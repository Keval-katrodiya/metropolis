interface QueueTask<T> {
  id: string;
  execute: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

export class RequestQueue {
  private queue: QueueTask<any>[];
  private processing: Set<string>;
  private pendingRequests: Map<string, Promise<any>>;
  private maxConcurrent: number;
  private activeCount: number;

  constructor(maxConcurrent: number = 10) {
    this.queue = [];
    this.processing = new Set();
    this.pendingRequests = new Map();
    this.maxConcurrent = maxConcurrent;
    this.activeCount = 0;
  }

  async enqueue<T>(id: string, task: () => Promise<T>): Promise<T> {
    // If same request is already being processed, wait for it
    if (this.pendingRequests.has(id)) {
      return this.pendingRequests.get(id);
    }

    const promise = new Promise<T>((resolve, reject) => {
      const queueTask: QueueTask<T> = {
        id,
        execute: task,
        resolve,
        reject,
      };

      this.queue.push(queueTask);
      this.processQueue();
    });

    this.pendingRequests.set(id, promise);

    promise.finally(() => {
      this.pendingRequests.delete(id);
    });

    return promise;
  }

  private async processQueue(): Promise<void> {
    if (this.activeCount >= this.maxConcurrent || this.queue.length === 0) {
      return;
    }

    const task = this.queue.shift();
    if (!task) return;

    // Check if this task is already being processed
    if (this.processing.has(task.id)) {
      // Skip and process next
      this.processQueue();
      return;
    }

    this.processing.add(task.id);
    this.activeCount++;

    try {
      const result = await task.execute();
      task.resolve(result);
    } catch (error) {
      task.reject(error as Error);
    } finally {
      this.processing.delete(task.id);
      this.activeCount--;
      this.processQueue();
    }
  }

  getQueueSize(): number {
    return this.queue.length;
  }

  getActiveCount(): number {
    return this.activeCount;
  }
}

