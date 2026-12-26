const raiz = document.documentElement

// ---------- Dia, tarde e noite ----------
const periodos = document.querySelector('.periodos')
const botoesPeriodo = [...periodos.querySelectorAll('button')]

function mostrarPeriodo(periodo) {
  raiz.dataset.periodo = periodo
  for (const b of botoesPeriodo) b.setAttribute('aria-pressed', b.dataset.periodoBotao === periodo)
}
periodos.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b) mostrarPeriodo(b.dataset.periodoBotao)
})
mostrarPeriodo(raiz.dataset.periodo)
document.querySelector('.comandos').hidden = false
// Os outros dois céus só são baixados depois que a página abriu.
addEventListener('load', () => raiz.classList.add('pronto'))

// ---------- Passeio por Porto Lume ----------
// x e y são a posição do lugar na pintura, de 0 a 1.
const lugares = [
  { nome: 'Casa', x: 0.223, y: 0.628, texto: 'Começa como kitnet. Dá para decorar e, mais para a frente, morar numa cobertura.' },
  { nome: 'Cafeteria', x: 0.195, y: 0.792, texto: 'Seu primeiro emprego. Se atender rápido, ganha gorjeta.' },
  { nome: 'Parque', x: 0.436, y: 0.712, texto: 'Aqui você adota um gato ou um cachorro. Também tem balanço e bicicleta.' },
  { nome: 'Shopping', x: 0.7, y: 0.645, texto: 'As lojas de roupa ficam aqui. Dá para provar tudo antes de comprar.' },
  { nome: 'Salão', x: 0.573, y: 0.783, texto: 'Cabelo, unha e maquiagem. O que você compra dá para usar em casa depois.' },
  { nome: 'Mercado', x: 0.475, y: 0.807, texto: 'Compre comida para cozinhar em casa. O caixa conta piadas ruins.' },
  { nome: 'Academia', x: 0.648, y: 0.783, texto: 'Treinar deixa você mais rápida no trabalho.' },
  { nome: 'Faculdade', x: 0.477, y: 0.635, texto: 'Curso de moda, de graça. Com o diploma, os trabalhos pagam mais.' },
  { nome: 'Banco', x: 0.762, y: 0.768, texto: 'Junte dinheiro aqui para comprar um apartamento maior.' },
  { nome: 'Aeroporto', x: 0.241, y: 0.553, texto: 'Ainda não dá para viajar. Outras cidades vêm depois.' },
]
const estrela = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1Q13.2 10.8 23 12Q13.2 13.2 12 23Q10.8 13.2 1 12Q10.8 10.8 12 1Z"/></svg>'
const abertura = document.querySelector('.abertura')
const mundo = abertura.querySelector('.mundo')
const grupo = abertura.querySelector('.lugares')
const cartao = abertura.querySelector('.cartao')
const comandos = abertura.querySelector('.comandos')
const PINTURA = [1983, 1253]
let visitando = -1
let origem = null

const pinos = lugares.map((l, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.innerHTML = `${estrela}<span>${l.nome}</span>`
  b.style.left = `${l.x * 100}%`
  b.style.top = `${l.y * 100}%`
  b.addEventListener('click', () => visitar(i, b))
  grupo.append(b)
  return b
})

const limitar = (v, min, max) => Math.min(max, Math.max(min, v))
function enquadrar() {
  const L = abertura.clientWidth
  const A = abertura.clientHeight
  // Tela larga: um pouco maior e puxada para a esquerda, para o jacarandá não encostar no anúncio.
  const larga = L / A >= 1.25
  const escala = Math.max(L / PINTURA[0], A / PINTURA[1]) * (larga ? (L / A < 1.75 ? 1.13 : 1.09) : 1)
  const l = PINTURA[0] * escala
  const a = PINTURA[1] * escala
  const lugar = lugares[visitando]
  const zoom = lugar ? (L < 700 ? 1.3 : 1.7) : 1
  // Sem visita: cidade inteira, deslocada para o anúncio ficar no céu livre.
  let x = larga ? -Math.min(l - L, l * (innerHeight <= 500 ? 0.2 : 0.14)) : -(l - L) * (L >= 600 ? 0.74 : 0.58)
  // Tela larga e baixa: desce a pintura um pouco para sobrar mais céu.
  let y = Math.min(0, A - a + a * 0.06)
  abertura.style.setProperty('--ceu', `${y + a * 0.483}px`)
  if (lugar) {
    // Celular deitado: cartão ao lado, no lado oposto ao do lugar. Nos outros, embaixo.
    const direita = lugar.x > 0.5
    cartao.classList.toggle('esquerda', direita)
    const aoLado = matchMedia('(max-height: 500px) and (orientation: landscape)').matches
    const largura = aoLado ? L - cartao.offsetWidth - 20 : L
    const altura = aoLado ? A : A - cartao.offsetHeight - 20
    const px = lugar.x * l * zoom
    const py = lugar.y * a * zoom
    x = limitar((aoLado && direita ? L - largura / 2 : largura / 2) - px, L - l * zoom, 0)
    y = limitar(altura * 0.4 - py, A - a * zoom, 0)
    // O lugar nunca fica atrás do cartão, mesmo que a pintura termine antes da tela.
    // No celular não há pino, então o prédio inteiro precisa aparecer.
    y = Math.min(y, altura - (grupo.offsetParent ? 60 : a * zoom * 0.15) - py)
  }
  mundo.style.inset = 'auto'
  mundo.style.width = `${l}px`
  mundo.style.height = `${a}px`
  mundo.style.left = mundo.style.top = '0'
  mundo.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`
  mundo.style.setProperty('--inverso', 1 / zoom)
}
function visitar(i, quem) {
  const abrindo = visitando < 0
  if (abrindo) origem = quem
  visitando = (i + lugares.length) % lugares.length
  const { nome, texto } = lugares[visitando]
  cartao.querySelector('h2').textContent = nome
  cartao.querySelector('p').textContent = texto
  cartao.hidden = false
  comandos.hidden = true
  abertura.classList.add('passeando')
  pinos.forEach((p, n) => p.setAttribute('aria-pressed', n === visitando))
  mundo.classList.add('anda')
  enquadrar()
  if (abrindo && innerHeight < abertura.offsetHeight + 1) abertura.scrollIntoView({ block: 'start' })
  if (abrindo || pinos.includes(quem)) cartao.focus({ preventScroll: true })
}
function sair() {
  visitando = -1
  cartao.hidden = true
  comandos.hidden = false
  abertura.classList.remove('passeando')
  pinos.forEach((p) => p.setAttribute('aria-pressed', false))
  enquadrar()
  origem?.focus({ preventScroll: true })
}
abertura.querySelector('.passear').addEventListener('click', (e) => visitar(0, e.currentTarget))
for (const b of cartao.querySelectorAll('[data-ir]'))
  b.addEventListener('click', () => visitar(visitando + Number(b.dataset.ir), b))
cartao.querySelector('[data-fechar]').addEventListener('click', sair)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && visitando >= 0) sair() })
new ResizeObserver(() => { mundo.classList.remove('anda'); enquadrar() }).observe(abertura)

// ---------- Espelho ----------
const visuais = [
  ['cacheado-castanho', 'cabelo castanho cacheado, sardas e sorriso'],
  ['rosa-coque', 'cabelo rosa com coque e batom preto'],
  ['preto-liso', 'cabelo preto liso e óculos'],
  ['verde-trancado', 'pele negra, cabelo verde texturizado e óculos'],
  ['ruivo-mechas', 'cabelo ruivo com franja e mechas loiras'],
  ['castanho-liso', 'pele morena, cabelo castanho liso e olhos violeta'],
  ['franja-ondas', 'cabelo castanho ondulado com franja e batom vermelho'],
  ['castanho-curto', 'cabelo castanho curto de pontas viradas'],
]
const TEMPO = 3000 // milissegundos em cada boneca
const espelho = document.querySelector('.espelho')
const retrato = espelho.querySelector('.retrato')
const amostras = espelho.querySelector('.amostras')
const pausa = espelho.querySelector('.pausa')
let visual = 0

function mostrarVisual(i) {
  visual = i
  const [arquivo, nome] = visuais[i]
  const img = new Image(590, 630)
  img.alt = `Personagem com ${nome}`
  img.src = `assets/visuais/${arquivo}.webp`
  // Só troca com a imagem pronta; a nova aparece por cima da anterior.
  img.decode().catch(() => {}).then(() => {
    if (visual !== i) return
    const antigas = retrato.querySelectorAll('img')
    img.className = 'surge'
    retrato.append(img)
    setTimeout(() => antigas.forEach((o) => o.remove()), 600)
  })
  ;[...amostras.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i))
}
visuais.forEach(([arquivo, nome], i) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.setAttribute('aria-label', `Personagem com ${nome}`)
  b.setAttribute('aria-pressed', i === 0)
  b.innerHTML = `<img src="assets/visuais/${arquivo}.webp" alt="" loading="lazy">`
  b.addEventListener('click', () => { mostrarVisual(i); agendar() })
  amostras.append(b)
})
amostras.hidden = pausa.hidden = false

// Passa sozinho só com a seção na tela, e espera enquanto o mouse está em cima.
let relogio
let naTela = false
let emCima = false
let pausado = matchMedia('(prefers-reduced-motion: reduce)').matches
function agendar() {
  clearInterval(relogio)
  if (naTela && !emCima && !pausado)
    relogio = setInterval(() => mostrarVisual((visual + 1) % visuais.length), TEMPO)
}
function pausar(sim) {
  pausado = sim
  pausa.setAttribute('aria-label', sim ? 'Passar as personagens sozinho' : 'Pausar as personagens')
  pausa.querySelector('path').setAttribute('d', sim ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14')
  agendar()
}
pausa.addEventListener('click', () => pausar(!pausado))
for (const [evento, dentro] of [['pointerenter', true], ['pointerleave', false]])
  espelho.addEventListener(evento, (e) => {
    if (e.pointerType !== 'mouse') return
    emCima = dentro
    agendar()
  })
new IntersectionObserver(([e]) => { naTela = e.isIntersecting; agendar() }, { threshold: 0.3 }).observe(espelho)
pausar(pausado)

// ---------- Provador ----------
// Para pôr uma peça nova: salve a imagem em assets/roupas e acrescente uma linha.
// altura = tamanho no provador; encosta = quanto a peça sobe (negativo) ou desce.
// Medidas de uma mesma boneca, em unidades --u: a cintura fica em CINTURA e o
// chão no fim do pé. `sobra` é quanto a blusa passa da cintura; `chao`, onde o
// calçado pisa; `abre`, quanto cada pé se afasta para cair sob a barra da calça.
const CINTURA = 172
const pecas = {
  cima: [
    { img: 'blusa-onca', nome: 'Blusa de oncinha', altura: 240, sobra: 70 },
    { img: 'blusa-poa', nome: 'Blusa de poá', altura: 206, sobra: 38 },
    { img: 'blusa-borboleta', nome: 'Blusa de borboleta', altura: 202, sobra: 36 },
    { img: 'blusa-marfim', nome: 'Blusa marfim', altura: 230, sobra: 60 },
    { img: 'colete', nome: 'Colete', altura: 206, sobra: 42 },
  ],
  baixo: [
    { img: 'jeans-renda', nome: 'jeans com renda', altura: 430, largura: 278, chao: 654, abre: 28 },
    { img: 'saia', nome: 'saia de babado', altura: 262, chao: 630, abre: 0 },
    { img: 'jeans-dragao', nome: 'jeans dragão', altura: 430, chao: 654, abre: 14 },
    { img: 'shorts', nome: 'shorts xadrez', altura: 142, chao: 570, abre: 6 },
    { img: 'jeans-nevoa', nome: 'jeans névoa', altura: 430, chao: 654, abre: 22 },
  ],
  pes: [
    { img: 'coturno', nome: 'coturno', altura: 172 },
    { img: 'bota', nome: 'bota de cano alto', altura: 190 },
    { img: 'mocassim', nome: 'mocassim', altura: 88 },
  ],
}
const rotulos = { cima: 'parte de cima', baixo: 'parte de baixo', pes: 'calçado' }
const alturaSeta = { cima: 90, baixo: 330, pes: 600 }
const atual = { cima: 0, baixo: 0, pes: 0 }
const provador = document.querySelector('.provador')
const look = provador.querySelector('.look')
const setas = provador.querySelector('.setas')
const endereco = (p) => `assets/roupas/${p.img}.webp`

function vestir(parte, animar) {
  const caixa = look.querySelector(`[data-peca="${parte}"]`)
  const peca = pecas[parte][atual[parte]]
  // O par de calçados é uma imagem só: cada metade é um pé.
  const imgs = Array.from({ length: parte === 'pes' ? 2 : 1 }, () => {
    const img = new Image()
    img.alt = ''
    img.src = endereco(peca)
    return img
  })
  caixa.style.setProperty('--altura', peca.altura)
  caixa.style.setProperty('--largura', peca.largura ? `calc(${peca.largura} * var(--u))` : 'auto')
  caixa.classList.remove('troca')
  if (animar) {
    void caixa.offsetWidth
    caixa.classList.add('troca')
  }
  caixa.replaceChildren(...imgs)
}
function atualizar() {
  const [c, b, p] = ['cima', 'baixo', 'pes'].map((x) => pecas[x][atual[x]])
  look.querySelector('[data-peca="cima"]').style.setProperty('--topo', CINTURA + c.sobra - c.altura)
  const pes = look.querySelector('[data-peca="pes"]')
  // Com a perna de fora, calçado baixo sobe para não ficar solto lá embaixo.
  pes.style.setProperty('--topo', Math.min(b.chao - p.altura, CINTURA + 12 + b.altura + 56))
  pes.style.setProperty('--abre', b.abre)
  provador.querySelector('.legenda').textContent = `${c.nome}, ${b.nome} e ${p.nome}`
}
function trocar(parte, passo) {
  const n = pecas[parte].length
  atual[parte] = (atual[parte] + passo + n) % n
  vestir(parte, true)
  atualizar()
}

for (const parte of Object.keys(pecas)) {
  for (const passo of [-1, 1]) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'redondo'
    b.setAttribute('aria-label', `${passo < 0 ? 'Voltar' : 'Trocar'} ${rotulos[parte]}`)
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${passo < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`
    b.style[passo < 0 ? 'left' : 'right'] = '0'
    b.style.top = `calc(${alturaSeta[parte]} * var(--u) - 24px)`
    b.addEventListener('click', () => trocar(parte, passo))
    setas.append(b)
  }
  vestir(parte)
}
look.append(setas)
atualizar()
setas.hidden = false

const sortear = provador.querySelector('.sortear')
sortear.hidden = false
sortear.addEventListener('click', () => {
  // Cada parte anda pelo menos uma peça, então o look sempre muda.
  for (const parte of Object.keys(pecas))
    trocar(parte, 1 + Math.floor(Math.random() * (pecas[parte].length - 1)))
})

// Baixa as outras peças quando o provador se aproxima da tela.
new IntersectionObserver((entradas, obs) => {
  if (!entradas.some((e) => e.isIntersecting)) return
  obs.disconnect()
  for (const p of Object.values(pecas).flat()) new Image().src = endereco(p)
}, { rootMargin: '400px' }).observe(provador)

// ---------- Ligação da Vera ----------
const falas = [
  'Oi, aqui é a Vera.',
  'É sobre o seu casting.',
  'Tenho uma resposta.',
]
const celular = document.querySelector('.celular')
const status = celular.querySelector('.celular-status')
const conversa = celular.querySelector('.falas')
const acoes = celular.querySelector('.celular-acoes')
const [recusar, atender] = acoes.children
acoes.hidden = false

function dizer(texto, aviso) {
  const p = document.createElement('p')
  p.textContent = texto
  if (aviso) p.className = 'aviso'
  conversa.append(p)
}
function encerrar(titulo, texto) {
  status.textContent = titulo
  conversa.replaceChildren()
  dizer(texto, true)
  acoes.hidden = false
  recusar.hidden = true
  atender.textContent = 'Ligar de volta'
}
atender.addEventListener('click', () => {
  celular.classList.remove('chama')
  conversa.replaceChildren()
  status.textContent = 'Em ligação'
  acoes.hidden = true
  falas.forEach((f, i) => setTimeout(dizer, 500 + i * 2000, f))
  setTimeout(encerrar, 500 + falas.length * 2000 + 900, 'Ligação encerrada', '')
})
recusar.addEventListener('click', () => {
  celular.classList.remove('chama')
  encerrar('Chamada perdida', '')
})
new IntersectionObserver((entradas, obs) => {
  if (!entradas.some((e) => e.isIntersecting)) return
  obs.disconnect()
  celular.classList.add('chama')
}, { threshold: 0.6 }).observe(celular)
