// pesquisa com usuários (nov/2026): perfil, gênero, idade, aparelho, facilidade, jogo, satisfação,
// assinaria, indicaria (0-10), receitas feitas, o que melhorar, o que mais gostou
export const PROFILES = ["Donas e donos de casa", "Aposentados", "Trabalham fora", "Estudantes", "Fitness"];
export const GENDERS = ["Feminino", "Masculino", "Prefiro não dizer"];
export const DEVICES = ["Celular Android", "iPhone"];
export const SUBSCRIBE = ["Silver (R$ 9,90)", "Gold (R$ 14,90)", "Talvez", "Ficaria no Bronze"];
export const IMPROVE = ["Filtro por ingrediente que tenho em casa", "Lista de compras", "Login com Google", "Modo escuro", "Nada, está ótimo", "Notificações de lembrete", "Receitas veganas", "Ter mais receitas", "Vídeos do passo a passo"];
export const LIKED = ["Avaliações com foto", "Avatar", "Fotos das receitas", "Pontos e níveis", "Ranking", "Receitas fáceis", "Valor nutricional"];
export const ANSWERS = [
  [0, 0, 38, 0, 4, 3, 4, 2, 9, 8, 0, 0],
  [2, 1, 51, 0, 5, 4, 5, 2, 9, 5, 3, 0],
  [0, 1, 32, 1, 5, 4, 4, 2, 8, 10, 2, 0],
  [0, 0, 39, 1, 4, 4, 4, 3, 8, 6, 2, 4],
  [0, 0, 64, 0, 5, 5, 4, 0, 9, 6, 7, 4],
  [0, 1, 30, 0, 2, 5, 2, 3, 4, 2, 7, 0],
  [1, 0, 60, 1, 5, 4, 5, 2, 9, 10, 5, 2],
  [0, 0, 47, 0, 5, 5, 5, 0, 8, 6, 6, 1],
  [2, 0, 50, 0, 4, 3, 4, 3, 7, 3, 7, 6],
  [2, 0, 35, 0, 5, 5, 5, 0, 8, 4, 3, 2],
  [3, 1, 22, 0, 3, 5, 4, 3, 7, 6, 0, 1],
  [2, 1, 45, 0, 2, 1, 2, 3, 5, 2, 3, 5],
  [0, 0, 56, 0, 4, 5, 5, 2, 10, 6, 0, 5],
  [0, 0, 42, 0, 4, 3, 5, 1, 10, 1, 2, 1],
  [0, 1, 43, 0, 4, 2, 4, 2, 9, 2, 5, 6],
  [2, 1, 36, 0, 5, 3, 4, 0, 7, 10, 8, 4],
  [2, 1, 49, 0, 3, 4, 3, 3, 7, 3, 6, 4],
  [4, 2, 40, 0, 3, 4, 3, 2, 6, 6, 2, 5],
  [1, 1, 61, 1, 3, 3, 4, 2, 7, 4, 2, 2],
  [3, 0, 18, 0, 5, 3, 5, 3, 10, 5, 7, 6],
  [0, 1, 57, 0, 4, 2, 5, 2, 9, 2, 2, 6],
  [2, 1, 44, 0, 5, 1, 5, 0, 10, 5, 7, 5],
  [4, 0, 23, 1, 5, 4, 5, 2, 10, 5, 8, 3],
  [3, 1, 20, 0, 5, 5, 5, 2, 10, 1, 4, 3],
  [3, 1, 21, 0, 4, 5, 3, 3, 5, 5, 7, 0],
  [1, 0, 66, 0, 5, 3, 5, 2, 8, 1, 4, 6],
  [3, 0, 21, 1, 5, 5, 5, 2, 10, 8, 1, 1],
  [1, 0, 68, 0, 4, 2, 5, 1, 10, 1, 0, 6],
  [1, 0, 70, 0, 5, 3, 4, 0, 8, 4, 2, 0],
  [0, 0, 62, 0, 3, 1, 2, 3, 3, 1, 4, 5],
  [0, 1, 59, 1, 3, 4, 3, 3, 7, 6, 8, 2],
  [3, 0, 16, 0, 5, 4, 5, 0, 9, 5, 8, 5],
  [1, 1, 67, 0, 5, 4, 5, 2, 9, 2, 4, 4],
  [1, 0, 74, 1, 4, 4, 4, 2, 8, 3, 0, 1],
  [4, 0, 25, 0, 4, 5, 4, 0, 9, 4, 3, 0],
  [1, 0, 66, 1, 5, 4, 5, 3, 9, 6, 4, 2],
  [4, 0, 30, 1, 5, 4, 4, 0, 8, 5, 6, 6],
  [1, 0, 67, 0, 2, 3, 2, 3, 5, 2, 2, 4]
].map(([profile, gender, age, device, ease, game, satisfaction, subscribe, nps, cooked, improve, liked]) =>
  ({ profile, gender, age, device, ease, game, satisfaction, subscribe, nps, cooked, improve, liked }));
