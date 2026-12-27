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
// As peças vêm do jogo, na posição em que ficam no corpo da modelo. topo e altura
// estão em unidades --u: (y no jogo - 318) / 2,16 e (altura no jogo) / 2,16.
// As blusas curtas descem até topo + altura dar uns 199: sem a boneca, a barriga de
// fora pareceria um buraco.
// O centro da imagem é o eixo do corpo (x = 598 no jogo).
const pecas = {
  cima: [
    { img: 'blusa-selva', nome: 'Blusa Selva', topo: 22, altura: 215 },
    { img: 'blusa-petala', nome: 'Blusa Pétala', topo: 54, altura: 156 },
    { img: 'blusa-eclipse', nome: 'Blusa Eclipse', topo: 46, altura: 153 },
    { img: 'blusa-confete', nome: 'Blusa Confete', topo: 10, altura: 188.5 },
    { img: 'blusa-cacau', nome: 'Blusa Cacau', topo: 16.5, altura: 191.5 },
    { img: 'camisa-brisa', nome: 'Camisa Brisa', topo: 0.5, altura: 274 },
    { img: 'blusa-psique', nome: 'Blusa Psique', topo: 31.5, altura: 167 },
    { img: 'camiseta-brasil', nome: 'Camiseta Brasil', topo: 25, altura: 174 },
    { img: 'top-luar', nome: 'Top Luar', topo: 56, altura: 143 },
    { img: 'blusa-nuvem', nome: 'Blusa Nuvem', topo: 22, altura: 243 },
    { img: 'trico-onix', nome: 'Tricô Ônix', topo: 33, altura: 244 },
    { img: 'blusa-alva', nome: 'Blusa Alva', topo: 55, altura: 144 },
    { img: 'colete-bruma', nome: 'Colete Bruma', topo: 25.5, altura: 180 },
    { img: 'regata-carvao', nome: 'Regata Carvão', topo: 53.5, altura: 145.5 },
    { img: 'camisa-brisa-preta', nome: 'Camisa Brisa Preta', topo: 0.5, altura: 274 },
    { img: 'blusa-pulso', nome: 'Blusa Pulso', topo: 46, altura: 153 },
  ],
  baixo: [
    { img: 'jeans-flare-noite', nome: 'Calça Flare Noite', topo: 181.5, altura: 461.5 },
    { img: 'cargo-petala', nome: 'Calça Cargo Pétala', topo: 170, altura: 465 },
    { img: 'saia-bruma', nome: 'Saia Bruma', topo: 185, altura: 255 },
    { img: 'calca-siroco', nome: 'Calça Siroco', topo: 184.5, altura: 436.5 },
    { img: 'jeans-arabesco', nome: 'Jeans Arabesco', topo: 183, altura: 461.5 },
    { img: 'saia-noite', nome: 'Minissaia Noite', topo: 170.5, altura: 125 },
    { img: 'saia-rebelde', nome: 'Minissaia Rebelde', topo: 179.5, altura: 105.5 },
    { img: 'cargo-carbono', nome: 'Cargo Carbono', topo: 183, altura: 421 },
    { img: 'jeans-grafite', nome: 'Jeans Grafite', topo: 183, altura: 461.5 },
    { img: 'calca-flare-ebano', nome: 'Calça Flare Ébano', topo: 180.5, altura: 456.5 },
  ],
  pes: [
    { img: 'coturno-breu', nome: 'Coturno Breu', topo: 553.5, altura: 103 },
    { img: 'scarpin-verniz', nome: 'Scarpin Verniz', topo: 597.5, altura: 79 },
    { img: 'bota-bruma', nome: 'Botas Bruma', topo: 490.5, altura: 165 },
    { img: 'sapatilha-tabi', nome: 'Sapatilha Tabi Preta', topo: 615, altura: 44 },
    { img: 'tenis-dueto', nome: 'Tênis Dueto', topo: 590, altura: 72.5 },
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
  const img = new Image()
  img.alt = ''
  img.src = endereco(peca)
  caixa.style.setProperty('--altura', peca.altura)
  caixa.style.setProperty('--topo', peca.topo)
  caixa.classList.remove('troca')
  if (animar) {
    void caixa.offsetWidth
    caixa.classList.add('troca')
  }
  caixa.replaceChildren(img)
}
function atualizar() {
  const [c, b, p] = ['cima', 'baixo', 'pes'].map((x) => pecas[x][atual[x]])
  // Com a perna de fora, o calçado sobe para não ficar solto lá embaixo.
  look.querySelector('[data-peca="pes"]').style.setProperty('--topo', Math.min(p.topo, b.topo + b.altura + 56))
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
