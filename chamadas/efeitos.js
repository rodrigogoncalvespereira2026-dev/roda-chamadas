/*
  Sons curtos da interface — os ficheiros vivem em public/sons e são copiados
  para o site e para o APK tal como estão.

  Cada som tem duas cópias em memória: um toque seguido de outro toca do
  princípio em vez de esperar que o anterior acabe. Qualquer falha (ficheiro
  em falta, autoplay barrado) é silenciosa — um som nunca pode travar o que o
  utilizador pediu.
*/

const FICHEIROS = {
  abrir: "/sons/open.mp3",
  marcar: "/sons/select.mp3",
};

const VOLUME = { abrir: 0.5, marcar: 0.45 };
const COPIAS = 2;

const filas = new Map();

function fila(nome) {
  const existente = filas.get(nome);
  if (existente) return existente;

  const nova = {
    elementos: Array.from({ length: COPIAS }, () => {
      const audio = new Audio(FICHEIROS[nome]);
      audio.preload = "auto";
      audio.volume = VOLUME[nome];
      return audio;
    }),
    proximo: 0,
  };

  filas.set(nome, nova);
  return nova;
}

/** Toca um dos sons da interface. Sem áudio disponível, não faz nada. */
export function tocarEfeito(nome) {
  if (!FICHEIROS[nome]) return;

  try {
    const { elementos, proximo } = fila(nome);
    const audio = elementos[proximo];
    filas.get(nome).proximo = (proximo + 1) % COPIAS;

    audio.currentTime = 0;
    audio.play?.().catch(() => {});
  } catch {
    /* som é extra: se falhar, a ação segue na mesma */
  }
}

/*
  Som contínuo: o `roll` acompanha a roda enquanto ela gira, em ciclo, e cala
  quando a roda para. Um só elemento por som — repetir o ficheiro de 1,1 s
  encaixa no movimento sem ter de acertar no fim de cada volta.
*/
const LACOS = {
  girar: { endereco: "/sons/roll.mp3", volume: 0.6 },
};

let laco = null;

/** Começa (ou continua) um som em ciclo. */
export function tocarLaco(nome) {
  const config = LACOS[nome];
  if (!config) return;

  try {
    if (!laco || laco.nome !== nome) {
      pararLaco();

      const audio = new Audio(config.endereco);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = config.volume;

      laco = { nome, audio };
    }

    if (laco.audio.paused) {
      laco.audio.currentTime = 0;
      laco.audio.play?.().catch(() => {});
    }
  } catch {
    /* sem áudio, a roda gira na mesma */
  }
}

/** Cala o som de ciclo, se estiver a tocar. O elemento fica pronto para o
 * próximo giro — nunca há mais do que um em memória. */
export function pararLaco() {
  if (!laco) return;

  try {
    laco.audio.pause();
    laco.audio.currentTime = 0;
  } catch {
    /* já estava parado */
  }
}
