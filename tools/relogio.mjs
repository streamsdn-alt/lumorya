// Só para as fotos: adianta o relógio do servidor de teste (LY_ADIANTA, em milissegundos), para a raid cair na hora da foto. O servidor de verdade não carrega este arquivo.
const real = Date.now, mais = Number(process.env.LY_ADIANTA || 0); Date.now = () => real() + mais;
