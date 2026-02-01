import { Injectable, Logger } from '@nestjs/common';

const MAX_RETRIES = 3;
const BASE_DELAY = 1000;

/**
 * Sleep utility for retry delays
 */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = MAX_RETRIES,
  logger?: Logger,
  operationName?: string,
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt === maxRetries) {
        logger?.error(
          `${operationName || 'Operation'} failed after ${maxRetries} attempts: ${lastError.message}`,
        );
        throw lastError;
      }

      // Exponential backoff: 2s, 4s, 8s
      const delay = Math.pow(2, attempt) * BASE_DELAY;
      logger?.warn(
        `${operationName || 'Operation'} attempt ${attempt} failed, retrying in ${delay}ms...`,
      );
      await sleep(delay);
    }
  }

  throw lastError;
}

@Injectable()
export class RetryService {
  private readonly logger = new Logger(RetryService.name);

  async execute<T>(
    fn: () => Promise<T>,
    operationName?: string,
    maxRetries: number = MAX_RETRIES,
  ): Promise<T> {
    return retryWithBackoff(fn, maxRetries, this.logger, operationName);
  }
}
