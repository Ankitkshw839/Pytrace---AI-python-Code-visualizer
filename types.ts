export interface ExecutionStep {
  line: number;
  variables: Record<string, string>;
  output: string;
  explanation: string;
}

export interface TraceResponse {
  steps: ExecutionStep[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
