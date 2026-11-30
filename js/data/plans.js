// preço por mês; limit = receitas abertas por período
export const PLANS = [
  {
    name: "Bronze",
    price: 0,
    limit: 1,
    period: "week",
    headline: "1 receita por semana",
    perks: ["Para conhecer o EcoChef", "Pontos, troféus e ranking semanal"],
  },
  {
    name: "Silver",
    price: 9.9,
    limit: 3,
    period: "day",
    headline: "3 receitas por dia",
    perks: ["Tudo do Bronze", "Receitas testadas para o dia a dia"],
  },
  {
    name: "Gold",
    price: 14.9,
    limit: 8,
    period: "day",
    headline: "8 receitas por dia",
    perks: ["Tudo do Silver", "Chefinho, o assistente que acha receitas", "Receitas exclusivas Gold"],
  },
  {
    name: "Diamond",
    price: 29.9,
    limit: Infinity,
    period: "day",
    headline: "Receitas ilimitadas",
    perks: [
      "Tudo do Gold",
      "Nutricionista para tirar dúvidas na hora",
      "Vídeos com chefs e criadores convidados",
      "Receitas exclusivas Diamond",
    ],
  },
];

// códigos de afiliados (influenciadores e nutricionistas parceiros)
export const AFFILIATE = { discount: 0.15, months: 3, commission: 0.2 };
export const AFFILIATE_CODES = {
  CHEFZE: "Chef Zé",
  DONAMARIA: "Dona Maria",
  BIAFIT: "Bia Fitness",
  NUTRIANA: "Nutricionista Ana",
};

export const planName = index => PLANS[index].name;
export const periodName = period => (period === "week" ? "semana" : "dia");
