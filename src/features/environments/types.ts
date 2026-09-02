export type EnvironmentVariable = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
  isSecret?: boolean;
  description?: string;
};

export type Environment = {
  id: string;
  name: string;
  description: string;
  isGlobal?: boolean;
  variables: EnvironmentVariable[];
  createdAt: number;
  updatedAt: number;
};

export type VariableMap = Record<string, string>;

export type EnvironmentFilter = {
  search: string;
  enabledOnly: boolean;
};
