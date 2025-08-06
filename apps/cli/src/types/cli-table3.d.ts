declare module 'cli-table3' {
  interface TableOptions {
    head?: string[];
    colWidths?: number[];
    style?: {
      head?: string[];
      border?: string[];
    };
    chars?: any;
  }

  class Table {
    constructor(options?: TableOptions);
    push(...args: any[]): void;
    toString(): string;
  }

  export = Table;
}