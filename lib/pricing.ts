export interface ModelPricing {
  inputCost: number;
  outputCost: number;
}

export const modelPricing: { [key: string]: ModelPricing } = {
  "gpt-5-2-pro": { inputCost: 21.0, outputCost: 168.0 },
  "gpt-5-2-thinking": { inputCost: 1.75, outputCost: 14.0 },
  "gpt-5-2-instant": { inputCost: 1.75, outputCost: 14.0 },
  "gpt-5-2-chat": { inputCost: 1.75, outputCost: 14.0 },
  "gpt-5-2": { inputCost: 1.75, outputCost: 14.0 },
  "gpt-5-1-pro": { inputCost: 15.0, outputCost: 120.0 },
  "gpt-5-1-thinking": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-1-instant": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-1-chat": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-1": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-instant": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-chat": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-pro": { inputCost: 15.0, outputCost: 120.0 },
  "gpt-5-a-t-mini": { inputCost: 0.25, outputCost: 2.0 },
  "gpt-5-t-mini": { inputCost: 0.25, outputCost: 2.0 },
  "gpt-5-thinking": { inputCost: 1.25, outputCost: 10.0 },
  "gpt-5-mini": { inputCost: 0.25, outputCost: 2.0 },
  "gpt-5": { inputCost: 1.25, outputCost: 10.0 },
  "o3-pro": { inputCost: 20.0, outputCost: 80.0 },
  "gpt-4-1-mini": { inputCost: 0.4, outputCost: 1.6 },
  "gpt-4-1": { inputCost: 2.0, outputCost: 8.0 },
  "gpt-4-5": { inputCost: 75.0, outputCost: 150.0 },
  o3: { inputCost: 2.0, outputCost: 8.0 },
  "o4-mini-high": { inputCost: 1.1, outputCost: 4.4 },
  "o4-mini": { inputCost: 1.1, outputCost: 4.4 },
  research: { inputCost: 10.0, outputCost: 40.0 }, // deep research uses o3 model
  "o1-pro": { inputCost: 150.0, outputCost: 600.0 },
  "o3-mini-high": { inputCost: 1.1, outputCost: 4.4 },
  "o3-mini": { inputCost: 1.1, outputCost: 4.4 },
  o1: { inputCost: 15.0, outputCost: 60.0 },
  "o1-preview": { inputCost: 15.0, outputCost: 60.0 },
  "o1-mini": { inputCost: 1.1, outputCost: 4.4 },
  "gpt-4o-canmore": { inputCost: 2.5, outputCost: 10.0 }, // gpt 4o with canvas mode model
  "gpt-4o-mini": { inputCost: 0.15, outputCost: 0.6 },
  "gpt-4o": { inputCost: 2.5, outputCost: 10.0 },
  "gpt-4-turbo": { inputCost: 10.0, outputCost: 30.0 },
  "gpt-4": { inputCost: 30.0, outputCost: 60.0 },
  "gpt-4-vision-preview": { inputCost: 10.0, outputCost: 30.0 },
  "gpt-3.5-turbo": { inputCost: 0.5, outputCost: 1.5 },
  "text-davinci-002": { inputCost: 20.0, outputCost: 20.0 },
};

export const calculateCost = (
  tokens: number,
  costPerMillion: number
): number => {
  return (tokens / 1000000) * costPerMillion;
};

export const getPricing = (model: string): ModelPricing => {
  if (model.startsWith("text-davinci-002-render")) {
    return modelPricing["text-davinci-002"];
  }
  return modelPricing[model] || { inputCost: 1.25, outputCost: 10.0 };
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
};

export const formatCurrency = (amount: number): string =>
  `$${amount.toFixed(2)}`;
