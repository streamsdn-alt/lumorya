// O nome no botão de ação para o que aparece e some no mapa. Recebe qualquer ponto do mapa (também os fixos, que não têm `def`) e devolve undefined se não for daqui.
export const rotuloVivo = p => ({ boss: 'Enfrentar', lendario: 'Enfrentar', raid: p.def && p.def.fase === 'chamada' ? 'Apontar' : 'Enfrentar', altar: 'Altar', baudia: 'Abrir', mercador: 'Falar' })[p.tipo];
