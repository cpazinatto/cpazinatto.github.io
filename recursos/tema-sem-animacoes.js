// ── tema/js/01-inicio.js: Abertura do tema das aulas, listas e módulos: quadros, seções, pintura do quadro atual, folga dos radicais.
// O tema.js publicado é a junção, na ordem dos números, de tema/js/*.js (publicar_recursos em tema/construir.py); as partes
// compartilham o mesmo escopo (a função aberta em 01 fecha em 08) e não funcionam sozinhas.
// Navegação das aulas. Teclas: setas, espaço, PageUp/PageDown (passador), Home, End.
// M troca claro/escuro, T as cores, L a letra, A o tamanho da letra (tema/preferencias.js), F tela cheia, V visão geral.
// Na aula, I abre o índice retrátil e Backspace ou Esc voltam a "Aulas e exercícios"; nas listas e nos módulos, I volta ao índice.
// Endereço da aula (12/11/2026): #7 é o quadro de rodapé 7; #s2 é a abertura da Seção 2.
// Parâmetros: ?modo=escuro, ?cores=, ?letra=, ?tamanho=, ?conferir.
// Nas animações: + e - mudam o valor (segurar repete), R volta ao valor do passo, 1 a 9 escolhem o controle quando há mais de um.
(function(){
  document.documentElement.classList.add('js');
  var raiz=document.documentElement, qs=[].slice.call(document.querySelectorAll('.quadro'));
  var par=new URLSearchParams(location.search), i=0, passo=1;
  // Lista de exercícios: página que rola; os quadros da resolução abrem por cima dela, um grupo por questão.
  var lista=document.body.classList.contains('pag-lista'),origem=null;
  function aberto(){return !lista||document.body.classList.contains('visor-aberto')}
  // Seção de cada quadro (pelo divisor mais recente) e quantos quadros têm número de rodapé.
  var secDe=[],nomeSec={},secReal={},numerados=0;
  (function(){var s=0;qs.forEach(function(q){
    if(q.classList.contains('divisor')){var t=((q.querySelector('.ses')||{}).textContent||'').trim(),m=t.match(/^Seção (\d+) de \d+: (.*)$/);s=m?+m[1]:s+1;nomeSec[s]=m?m[2]:t;if(m)secReal[s]=1}
    secDe.push(s);if(q.dataset.n)numerados++})})();
  function mesma(k){return !lista||(qs[k]&&qs[k].dataset.q===qs[i].dataset.q)}

  function maxPasso(q){return Math.max.apply(null,[1].concat([].map.call(q.querySelectorAll('[data-passo]'),function(e){return +e.dataset.passo})))}
  function pintar(){
    if(!qs.length)return;
    qs.forEach(function(q,k){q.classList.toggle('ativo',k===i)});
    // data-ate: o elemento some depois desse passo (19/11/2026, T03: o triângulo da inclinação só no passo do seu ponto).
    // Sem data-passo, o elemento está à vista desde o primeiro passo (25/11/2026, T01 a T03 de Matemática I: o data-ate sozinho era ignorado).
    [].forEach.call(qs[i].querySelectorAll('[data-passo],[data-ate]'),function(e){e.classList.toggle('oculto',+(e.dataset.passo||1)>passo||(!!e.dataset.ate&&passo>+e.dataset.ate))});
    ajustarRadicais(qs[i]);ajustarSinais(qs[i]);
    pintarAnimacoes();marcarEscolhido();
    var c=document.getElementById('cont');if(c)c.textContent=lista?(i+1)+' / '+qs.length:qs[i].dataset.n?qs[i].dataset.n+' / '+numerados:'Seção '+secDe[i];
    botoes();
    if(lista)return barraLista();
    try{history.replaceState(null,'','#'+(qs[i].dataset.n||'s'+secDe[i]))}catch(e){}
    vistos[i]=1;pintarProg();marcarIndice();guardarUltima();
  }
  // O Chrome reserva espaço a mais à direita do radical da Luciole Math, e a sobra varia com o ambiente.
  // Mede a sobra real em cada fórmula e desconta só ela: se não houver sobra, nada muda.
  function ajustarRadicais(q){
    [].forEach.call(q.querySelectorAll('msqrt,mroot'),function(m){
      if(m.closest('.lbf'))return;
      m.style.marginInlineEnd='';
      var alvo=m.tagName.toLowerCase()==='mroot'?m.firstElementChild:m,fim=-1e9;
      [].forEach.call(alvo.querySelectorAll('mi,mn,mo,mtext,mfrac'),function(e){var b=e.getBoundingClientRect();if(b.width)fim=Math.max(fim,b.right)});
      if(alvo.matches('mi,mn,mo,mtext'))fim=alvo.getBoundingClientRect().right;
      var total=m.getBoundingClientRect();if(!total.width||fim<0)return;
      var sobra=total.right-fim,fs=parseFloat(getComputedStyle(m).fontSize);
      if(sobra>1)m.style.marginInlineEnd=(-sobra/fs+.04).toFixed(3)+'em';
    });
  }
  // Sinal com nota em cima ou embaixo (L'H e a forma, T19, 19/11/2026) na coluna dos "=" do <conta>: a pilha é mais larga
  // que o "=", que sai do alinhamento; puxa a fórmula para a esquerda até o "=" ficar na coluna dos outros.
  // Linhas seguidas de exemplo que começam por fórmula com sinal (3x²−48 = 0, x² = 16, x = 4): o primeiro sinal de cada uma
  // vai para a mesma vertical, empurrando a linha (20/11/2026, professor: "Ajusta onde falta então também"; os módulos de base
  // não têm o <conta>). Mesmo agrupamento da conferência "iguais desalinhados".
  function alinharLinhas(q){
    var REL=['=','≈','<','>','≤','≥','≠'];
    var sinal=function(c){var m=c.querySelector('math');if(!m)return null;return [].find.call(m.querySelectorAll('mo'),function(x){return REL.indexOf(x.textContent.trim())>=0})||null};
    [].forEach.call(q.querySelectorAll('.bloco.ex,.bloco.ga'),function(b){
      var g=[],grupos=[];
      [].forEach.call(b.children,function(c){
        var ok=c.tagName==='P'&&c.firstChild&&(c.firstChild.nodeName.toLowerCase()==='math'||(c.firstChild.nodeType===3&&!c.firstChild.textContent.trim()&&c.firstElementChild&&c.firstElementChild.tagName.toLowerCase()==='math'&&c.firstElementChild===c.querySelector('*')));
        var s=ok?sinal(c):null;if(s){g.push([c,s])}else{if(g.length>1)grupos.push(g);g=[]}});
      if(g.length>1)grupos.push(g);
      grupos.forEach(function(gr){
        gr.forEach(function(p){p[0].style.paddingInlineStart=''});
        var xs=gr.map(function(p){return p[1].getBoundingClientRect().left});if(xs.some(function(x){return !x}))return;
        var alvo=Math.max.apply(null,xs),esc=b.offsetWidth?b.getBoundingClientRect().width/b.offsetWidth:1;
        gr.forEach(function(p,k){var d=(alvo-xs[k])/esc;if(d>.5)p[0].style.paddingInlineStart=(d/parseFloat(getComputedStyle(p[0]).fontSize)).toFixed(3)+'em'})});
    });
  }
  // Números em coluna de tabela alinhados pelo algarismo das unidades (06/12/2026, professor, T10 da Matemática I, quadro 22:
  // "Tem uns problemas de alinhamento com relação ao - e os números, não?"). Numa coluna em que toda célula é só um número (ou
  // vazia, ou lacuna), o fim da parte inteira de cada número (o sinal fica à esquerda, a vírgula e as casas à direita) vai para
  // a mesma vertical; o cabeçalho curto da coluna (a letra) termina nela também. Só desloca o conteúdo (position:relative), sem
  // mudar a largura das colunas; a vertical fica onde todos cabem na célula, o mais perto possível de onde já estavam.
  function alinharNumeros(q){
    var NUM=/^[−\-+]?\d+(?:[    ]\d{3})*(?:,\d+)?$/;
    [].forEach.call(q.querySelectorAll('table'),function(t){
      if(t.closest('svg')||t.classList.contains('passos-conta'))return;
      // Tabela deitada (x e f(x) em linhas, o nome à esquerda): cada coluna é um par, centralizado; alinhar as unidades deixaria a
      // linha do x com espaços desiguais. Fica como está.
      if(t.rows.length&&[].every.call(t.rows,function(tr){return tr.cells.length&&tr.cells[0].tagName==='TH'})&&[].some.call(t.rows[0].cells,function(c,i){return i>0&&c.tagName==='TD'}))return;
      // Volta tudo ao natural antes de medir: limpar uma célula por vez mudava a largura da coluna no meio da medição, e o
      // resultado alternava entre deslocar e alargar a cada chamada (06/12/2026).
      [].forEach.call(t.querySelectorAll('.alnum'),function(sp){sp.style.left='';sp.style.paddingInlineStart='';sp.style.paddingInlineEnd=''});
      var cols={};
      // Coluna de cada célula contando as que descem de linhas de cima (rowspan), como no pote do T08 da Matemática I.
      var ocup=[];
      [].forEach.call(t.rows,function(tr,y){var x=0;ocup[y]=ocup[y]||[];[].forEach.call(tr.cells,function(c){
        while(ocup[y][x])x++;var k=x;
        for(var dy=0;dy<c.rowSpan;dy++){ocup[y+dy]=ocup[y+dy]||[];for(var dx=0;dx<c.colSpan;dx++)ocup[y+dy][x+dx]=1}
        x+=c.colSpan;if(c.colSpan===1)(cols[k]=cols[k]||[]).push(c)})});
      Object.keys(cols).forEach(function(k){
        var nums=[],cab=[],ok=true;
        cols[k].forEach(function(c){
          var s=c.textContent.replace(/\s+/g,'');
          if(c.tagName==='TH'){if(s.length&&s.length<=2&&!c.querySelector('.lacuna'))cab.push(c);return}
          if(!s||c.querySelector('.lacuna'))return;
          if(NUM.test(s))nums.push(c);else ok=false});
        if(!ok||nums.length<2)return;
        var esc=t.offsetWidth?t.getBoundingClientRect().width/t.offsetWidth:1;
        var todas=nums.concat(cab).map(function(c){
          var sp=c.querySelector(':scope>.alnum');
          if(!sp){sp=document.createElement('span');sp.className='alnum';while(c.firstChild)sp.appendChild(c.firstChild);c.appendChild(sp)}
          // A medida é a do próprio número (o conteúdo da caixa), não a da caixa: no Safari a caixa às vezes toma a largura da célula.
          var rg=document.createRange();rg.selectNodeContents(sp);var r=rg.getBoundingClientRect(),f=0,cs=getComputedStyle(c),cr=c.getBoundingClientRect();
          if(c.tagName==='TD'){var tw=document.createTreeWalker(sp,NodeFilter.SHOW_TEXT),n;
            while((n=tw.nextNode())){var i=n.textContent.indexOf(',');if(i>=0){var g=document.createRange();g.setStart(n,i);g.setEnd(sp,sp.childNodes.length);f=g.getBoundingClientRect().width;break}}}
          return {sp:sp,x:r.right-f,int:r.width-f,frac:f,L:cr.left+(parseFloat(cs.paddingLeft)||0)*esc,R:cr.right-(parseFloat(cs.paddingRight)||0)*esc,BL:cr.left,BR:cr.right}});
        var lo=Math.max.apply(null,todas.map(function(o){return o.L+o.int})),hi=Math.min.apply(null,todas.map(function(o){return o.R-o.frac}));
        // Sem folga no miolo da célula, o número pode usar a margem interna dela, sem passar da borda
        // (T10 da Matemática I, quadro 22: o 0,5 na coluna estreita do a).
        if(lo>hi+.5){lo=Math.max.apply(null,todas.map(function(o){return o.BL+o.int+1}));hi=Math.min.apply(null,todas.map(function(o){return o.BR-o.frac-1}))}
        var med=todas.reduce(function(s,o){return s+o.x},0)/todas.length,alvo=lo>hi?lo:Math.min(Math.max(med,lo),hi);
        // Nem com a margem cabe (x³ = 0,000729 e 729 no B15 do Cálculo): a coluna fica como era. Alargar a coluna foi tentado e saiu
        // (06/12/2026): no Safari, em coluna no limite, a tabela passava do lugar dela (T02 da Matemática I, quadro 40).
        if(lo>hi+.5)return;
        todas.forEach(function(o){var d=(alvo-o.x)/esc;if(Math.abs(d)>=.3){o.sp.style.position='relative';o.sp.style.left=(d/(parseFloat(getComputedStyle(o.sp).fontSize)||16)).toFixed(3)+'em'}});
      });
    });
  }
  function ajustarSinais(q){
    alinharLinhas(q);alinharNumeros(q);
    // Linha sem sinal (o lado esquerdo da conta, "De onde paramos: lim …") larga demais empurrava a coluna dos "=" para a direita e
    // espremia o resto da conta (19/11/2026, T09). Passando de um quarto da tabela, ela vai para a coluna dos sinais: os "=" de baixo ficam sob o começo dela.
    [].forEach.call(q.querySelectorAll('table.passos-conta'),function(t){
      [].forEach.call(t.querySelectorAll('tr'),function(tr){
        var l=tr.querySelector('td.l'),d=tr.querySelector('td.d');if(!l||!d||d.textContent.trim()||!l.querySelector('math'))return;
        var m=l.querySelector('math'),tw=t.getBoundingClientRect().width;
        if(tw&&m.getBoundingClientRect().width>tw*.25){while(l.firstChild)d.appendChild(l.firstChild)}
      })});
    [].forEach.call(q.querySelectorAll('table.passos-conta td.d'),function(td){
      var m=td.querySelector('math');if(!m)return;m.style.marginInlineStart='';
      var e=m.firstElementChild;while(e&&/^(semantics|mrow|mstyle)$/i.test(e.tagName)&&e.firstElementChild)e=e.firstElementChild;
      if(!e||!/^(munder|mover|munderover)$/i.test(e.tagName))return;
      var base=e.firstElementChild;while(base&&/^(mrow|munder|mover|munderover)$/i.test(base.tagName)&&base.firstElementChild)base=base.firstElementChild;
      if(!base||base.tagName.toLowerCase()!=='mo')return;
      var w=e.getBoundingClientRect().width,wb=base.getBoundingClientRect().width;if(!w||!wb||w-wb<1)return;
      m.style.marginInlineStart=(-(w-wb)/2/parseFloat(getComputedStyle(m).fontSize)).toFixed(3)+'em';
    });
  }
  // Lacunas iguais (30/11/2026, professor: "Sim", depois das revisões do T01 da Matemática I): com data-lacunas-iguais, as lacunas
  // de cada grupo (a mesma coluna de uma tabela, a mesma lista numerada ou a mesma linha) ficam com a largura da maior, para a largura não entregar
  // o tamanho da resposta. Em em, para acompanhar o tamanho do quadro; a resposta escondida já ocupa a largura dela.
  function igualarLacunas(q){
    if(!document.documentElement.hasAttribute('data-lacunas-iguais'))return;
    var gr={};[].forEach.call(q.querySelectorAll('.lacuna'),function(l){l.style.minWidth=l.dataset.mw||l.style.minWidth;l.dataset.mw=l.style.minWidth;
      var td=l.closest('td'),g=td?null:(function(){var ps=l.closest('.pistas');if(ps&&[].every.call(ps.querySelectorAll(':scope>.pista'),function(x){return x.querySelectorAll('.lacuna').length<=1}))return ps;return l.closest('p')||q})(),k=td?('t'+[].indexOf.call(q.querySelectorAll('table'),td.closest('table'))+':'+td.cellIndex):('g'+[].indexOf.call(q.querySelectorAll('*'),g));(gr[k]=gr[k]||[]).push(l)});
    for(var k in gr){var ls=gr[k];if(ls.length<2)continue;
      var mx=0;ls.forEach(function(l){var f=parseFloat(getComputedStyle(l).fontSize)||16;mx=Math.max(mx,l.getBoundingClientRect().width/f)});
      var antes=ls.map(function(l){return l.style.minWidth}),h0=fundo(q),d0=direita(q);
      ls.forEach(function(l){var f=parseFloat(getComputedStyle(l).fontSize)||16,w=l.getBoundingClientRect().width/f;if(w<mx-0.05)l.style.minWidth=(mx).toFixed(2)+'em'});
      // Salvaguarda: se igualar fizer o quadro crescer além do pé (linha que quebra numa coluna estreita), o grupo volta ao que era.
      var r=q.getBoundingClientRect();if(fundo(q)>Math.max(h0,limiteQ(q))+1||direita(q)>Math.max(d0,r.right-r.width*0.02)+1)ls.forEach(function(l,i){l.style.minWidth=antes[i]})}
  }
  function fundo(q){var inn=q.querySelector('.in'),b=0;if(!inn)return 0;[].forEach.call(inn.children,function(c){b=Math.max(b,c.getBoundingClientRect().bottom)});return b}
  function direita(q){var inn=q.querySelector('.in'),d=0;if(!inn)return 0;[].forEach.call(inn.querySelectorAll('*'),function(c){if(c.closest('svg')&&c.tagName.toLowerCase()!=='svg')return;var b=c.getBoundingClientRect();if(b.width)d=Math.max(d,b.right)});return d}
  function limiteQ(q){var pe=q.querySelector('.pe'),r=q.getBoundingClientRect();return pe?pe.getBoundingClientRect().top-r.width*0.004:r.bottom-r.height*0.035}
  function ajustarTudo(){
    qs.forEach(function(q){var a=q.classList.contains('ativo');q.classList.add('ativo');ajustarRadicais(q);ajustarSinais(q);igualarLacunas(q);if(!a)q.classList.remove('ativo')});
  }
  function ajustarTudoLista(){ajustarTudo();var m=document.querySelector('main');if(lista&&m)ajustarRadicais(m)}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ajustarTudoLista);else ajustarTudoLista();
  // Outra letra ou outro tamanho mudam as medidas: refaz depois que a fonte nova carregar.
  document.addEventListener('preferencias',function(){requestAnimationFrame(function(){
    var refazer=function(){ajustarTudoLista();animacoes.forEach(medirValores)};if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refazer);else refazer()})});
  var tr;window.addEventListener('resize',function(){clearTimeout(tr);tr=setTimeout(function(){ajustarRadicais(qs[i]);ajustarSinais(qs[i])},150)});

// ── tema/js/sem/02-animacoes.js: no lugar de 02-animacoes.js, no tema-sem-animacoes.js (02/12/2026, montagem modular).
  // Páginas sem gráfico animado nem sólido 3D (sem data-anima) carregam o tema-sem-animacoes.js: a mesma junção de tema/js/*.js,
  // com esta parte no lugar da 02. Assim, mudar as animações não muda essas páginas, e a conferência não as reabre. Aqui ficam só
  // os nomes que as outras partes usam, sem efeito; marcarEscolhido() esconde a dica das teclas das animações, como a 02 faz
  // quando o quadro não tem controle. Nome novo usado fora da 02 pede o seu par aqui (tema/conferir_pacotes_js.py confere).
  var animacoes=[];
  function parar(){}
  function desenhar(){}
  function medirValores(){}
  function pintarAnimacoes(){}
  function controlesAtivos(){return []}
  function marcarEscolhido(){atalhos.style.display='none'}
  function escolher(){}
  function ajustar(){}
  function voltarAoPasso(){}
  // A conferência das animações (08) usa forma() e um texto com "mover" (a marca munder/mover do MathML); ficam para o nome existir.
  function forma(c,v){return String(v)}
  function mover(){}
// ── tema/js/03-navegacao.js: Troca de quadro e de passo, visor das listas e dos módulos, tela cheia, visão geral, botões do menu.
  // Transição entre quadros: FADE ms para sumir e FADE ms para surgir. Os passos dentro de um quadro não têm transição.
  // Toques durante o fade só atualizam a posição: ao terminar, aparece o quadro mais recente, sem fila de animações.
  var FADE=180, fade=0, semMovimento=window.matchMedia('(prefers-reduced-motion: reduce)');
  raiz.style.setProperty('--fade',FADE+'ms');
  var veu=document.createElement('div');veu.className='veu';document.body.appendChild(veu);
  function revelar(){fade=0;pintar();raiz.classList.remove('trocando')}
  function mostrar(){if(!fade)pintar()}
  function ir(k,p,direto){
    k=Math.max(0,Math.min(qs.length-1,k));
    var muda=k!==i;i=k;passo=p||1;
    if(!muda||direto||semMovimento.matches||raiz.classList.contains('geral'))return mostrar();
    if(!fade){raiz.classList.add('trocando');fade=setTimeout(revelar,FADE)}
  }
  // Nada leva de uma parte ou resolução à seguinte: no fim, › fecha e volta à página. Questões desde 13/11/2026; partes dos módulos
  // (revisão, "Por que vale?", demonstrações) desde 17/11/2026 (professor: "ao final de uma parte, vai direto para a próxima. Não
  // quero."). Antes, as partes seguiam encadeadas (etapa 2 do layout, 12/11/2026).
  function seguinte(){return null}
  function prox(){if(passo<maxPasso(qs[i])){passo++;mostrar()}else if(i<qs.length-1&&mesma(i+1))ir(i+1);else if(lista&&seguinte())abrirLista(qs[i+1].dataset.q,null,true);else if(lista)fecharLista()}
  function ant(){if(passo>1){passo--;mostrar()}else if(i>0&&mesma(i-1))ir(i-1,maxPasso(qs[i-1]))}
  // Na lista: o passo conta todos os passos da questão; no último, o aviso diz para onde › leva.
  function barraLista(){var grupo=qs.filter(function(q){return q.dataset.q===qs[i].dataset.q}),feitos=0,total=0;
    grupo.forEach(function(q){var m=maxPasso(q);if(qs.indexOf(q)<i)feitos+=m;total+=m});
    var g=grupoDe(qs[i].dataset.q),s=document.getElementById('vpasso');if(s)s.textContent=(g?g.nome+' · ':'')+(innerWidth<=620?(feitos+passo)+'/'+total:'passo '+(feitos+passo)+' de '+total); // no celular, curto: o botão › não pode sair da tela (25/11/2026)
    var ult=feitos+passo>=total,seg=ult?seguinte():null,b=document.querySelector('.barra [data-v=prox]');
    if(b)b.setAttribute('aria-label',!ult?'Próximo passo':seg?'Seguir para '+seg.nome:'Fechar');
    var f=document.querySelector('.fim-q');if(f){f.classList.toggle('ver',ult);f.textContent=ult&&g?'Fim de '+g.nome+'. '+(seg?'› segue para '+seg.nome+'; Esc volta à página.':'› ou Esc volta à página.'):''}
    marcarGL()}
  function abrirLista(n,botao,seguindo){if(!seguindo)origem=botao||null;else{var gg=grupoDe(String(n));if(gg&&gg.bt)origem=gg.bt}
    [].forEach.call(document.querySelectorAll('.resol'),function(r){r.classList.toggle('aberta',r.dataset.q===String(n))});
    document.body.classList.add('visor-aberto');animacoes.forEach(function(a){parar(a);a.passo=0});
    var k=qs.findIndex(function(q){return q.dataset.q===String(n)});ir(k,1,true)}
  function fecharLista(){fecharGL();document.body.classList.remove('visor-aberto');animacoes.forEach(function(a){parar(a);a.passo=0});
    [].forEach.call(document.querySelectorAll('.resol.aberta'),function(r){r.classList.remove('aberta')});if(origem)origem.focus()}
  if(lista){
    [].forEach.call(document.querySelectorAll('[data-abre]'),function(b){b.addEventListener('click',function(){abrirLista(b.dataset.abre,b)})});
    var acoesBarra={ant:function(){ant()},prox:function(){prox()},fim:function(){fecharLista()},ind:function(){alternarGL()}};
    [].forEach.call(document.querySelectorAll('.barra [data-v]'),function(b){b.addEventListener('click',acoesBarra[b.dataset.v])});
  }
  // Tela cheia (10/11/2026): também com o nome antigo do Safari (webkit, iPad com iPadOS antigo). No iPhone a Apple não deixa
  // um site entrar em tela cheia: o botão fica esmaecido, e o jeito é "Adicionar à Tela de Início" (manifest.webmanifest).
  function podeTela(){return !!(document.fullscreenEnabled||document.webkitFullscreenEnabled)}
  function tela(){
    if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(raiz.requestFullscreen)raiz.requestFullscreen();else if(raiz.webkitRequestFullscreen)raiz.webkitRequestFullscreen()}
  // Visão geral (V): abre rolada até o quadro em que se estava, marcado, e não no começo da aula (professor, 18/11/2026: "seria
  // bom começar em torno do frame que está").
  function geral(){fecharIndice();raiz.classList.toggle('geral');botoes();
    qs.forEach(function(q,k){q.classList.toggle('aqui',k===i&&raiz.classList.contains('geral'))});
    if(raiz.classList.contains('geral')){qs.forEach(ajustarRadicais);
      requestAnimationFrame(function(){qs[i].scrollIntoView({block:'center',behavior:'instant'})})}
    else ajustarRadicais(qs[i]);pintarAnimacoes()}
  // Todos os botões ficam sempre no menu; os que não têm serventia no momento ficam esmaecidos.
  function podeVoltar(){return !raiz.classList.contains('geral')&&(passo>1||(i>0&&mesma(i-1)))}
  function podeAvancar(){return !raiz.classList.contains('geral')&&(passo<maxPasso(qs[i])||(i<qs.length-1&&mesma(i+1))||lista)}
  function botoes(){
    [].forEach.call(document.querySelectorAll('#bAnt,.barra [data-v=ant]'),function(b){b.disabled=!podeVoltar()});
    [].forEach.call(document.querySelectorAll('#bPro'),function(b){b.disabled=!podeAvancar()});
  }

// ── tema/js/04-menu.js: Menu dos quadros e a dica das teclas da animação.
  // Índice (botão e tecla I): as aulas e exercícios; os módulos de base dizem o seu em data-indice.
  var indice=document.body.dataset.indice||'../Aulas-e-exercicios.html';
  // Na aula (12/11/2026): "‹ Aulas" sai para o tópico em "Aulas e exercícios", e "Índice (I)" abre o índice retrátil.
  var cod=((document.querySelector('.divisor .cod')||{}).textContent||'').trim(),sair=indice+(cod?'#'+cod:'');
  var ctl=document.createElement('nav');ctl.className='ctl';ctl.setAttribute('aria-label','Navegação');
  // Pílula da aula (barra comum, 13/11/2026, docs/planejamento-barra.md): só o que é do quadro. "‹ Aulas", Anterior, Próxima, as
  // preferências, a busca e o "Ir para" passaram à barra do topo (caminho, painel Aparência e "Ir para"); Backspace segue voltando.
  ctl.innerHTML='<button id="bAnt" aria-label="Anterior">‹</button><span id="cont"></span><button id="bPro" aria-label="Próximo">›</button>'+
    (lista?'<a href="'+indice+'">Índice (I)</a>':'<button id="bInd" aria-expanded="false" aria-controls="indice">Índice (I)</button>')+
    '<button id="bGer">Visão geral (V)</button><button id="bTel">Tela cheia (F)</button>';
  document.body.appendChild(ctl);
  // Dica das teclas da animação, no canto de cima, onde nunca encontra o menu. Fica sempre visível em quadro com controle.
  var atalhos=document.createElement('div');atalhos.className='ctl atalhos';
  atalhos.innerHTML='<span><kbd>+</kbd> <kbd>−</kbd> muda o valor</span><span><kbd>R</kbd> volta ao passo</span><span class="varios"></span>';
  document.body.appendChild(atalhos);
// ── tema/js/05-indice-aula.js: Índice retrátil da aula, linha de progresso, quadros vistos e "continuar de onde parou".
  // Índice retrátil da aula (12/11/2026, do mock aprovado em ../mock-layout/aula.html): só aparece quando chamado (I, botão
  // "Índice", alça na borda esquerda) e some com Esc, clique fora ou ao escolher um quadro; fixado, fica ao lado do quadro.
  // Abas: os quadros desta aula (com filtros), miniaturas (montadas só quando a aba abre) e todas as aulas (do <template>
  // que o construir.py põe na página). A linha de progresso, no alto, tem um trecho por seção e aparece com o menu.
  var gav=null,vistos={},prog=null,rolar=null,aba='aula',filtro='tudo',alca=null,ta=0,infos=[];
  // Seções de aprofundamento (etapa 2, 22/11/2026): a camada de cada seção, do data-camada do divisor (nunca do texto "Seção N de M").
  var camSec={},LIVRO='<svg class="ic-livro" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z"/><path d="M12 6.5v13"/></svg>';
  if(!lista)qs.forEach(function(q,k){if(q.classList.contains('divisor')&&q.dataset.camada)camSec[secDe[k]]=q.dataset.camada});
  var SELO_CURTO='<span class="selo-curto" title="Para estudar sozinho, fora da prova">'+LIVRO+'aprofundamento</span>';
  var ROT={te:'Teorema',ex:'Exemplo',sv:'Sua vez',ga:'Gancho',at:'Atenção',re:'Retomada',tit:'',div:'',gab:'Gabarito'};
  function htmlDe(el,tira){if(!el)return '';var c=el.cloneNode(true);[].forEach.call(c.querySelectorAll(tira||'.rot,.base-etq'),function(x){x.remove()});
    [].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});return c.innerHTML.trim()}
  function infoDe(q,k){
    if(q.classList.contains('divisor'))return {tipo:'div',rotulo:'',titulo:'Abertura da seção'};
    var f=q.querySelector('.faixa span');
    if(q.classList.contains('gabarito'))return {tipo:'gab',rotulo:f?f.textContent:'Gabarito',titulo:'Resolução'};
    if(q.classList.contains('suavez'))return {tipo:'sv',rotulo:f?f.textContent:'Sua vez',titulo:htmlDe(q.querySelector('.in>h2'))||htmlDe(q.querySelector('.in p'))||htmlDe(q.querySelector('.bloco>h3'))};
    var b=q.querySelector('.bloco'),r=q.querySelector('.bloco>h3 .rot'),h2=q.querySelector('.in>h2'),h3=q.querySelector('.bloco>h3');
    var c=b?b.classList:{contains:function(){return false}};
    var tipo=c.contains('te')||c.contains('de')?'te':c.contains('ex')?'ex':c.contains('ga')?'ga':c.contains('at')?'at':c.contains('re')?'re':'tit';
    if(h2)return {tipo:r?tipo:'tit',rotulo:r?r.textContent.replace(/\s+/g,' ').trim():'',titulo:htmlDe(h2)};
    return {tipo:tipo,rotulo:r?r.textContent.replace(/\s+/g,' ').trim():'',titulo:htmlDe(h3)||('Quadro '+(q.dataset.n||k+1))}}
  function montarIndice(){
    if(!gav)return;gav.querySelector('.filtros').style.display=aba==='aula'?'':'none';
    if(aba==='todas'){var tp=document.getElementById('todas-aulas');rolar.innerHTML='<div class="aulas-l">'+(tp?tp.innerHTML:'')+'</div>';
      var at=rolar.querySelector('.item-a.atual a');if(at)at.addEventListener('click',function(e){e.preventDefault();fecharIndice()});return}
    if(aba==='minis'){var h='<div class="minis">';qs.forEach(function(q,k){h+='<button class="mini'+(camSec[secDe[k]]?' aprof':'')+'" data-k="'+k+'" aria-label="'+(q.dataset.n?'Quadro '+q.dataset.n:'Seção '+secDe[k])+'"><span class="rotn">'+(q.dataset.n||'Seção '+secDe[k])+'</span></button>'});
      rolar.innerHTML=h+'</div>';
      [].forEach.call(rolar.querySelectorAll('.mini'),function(m){var c=qs[+m.dataset.k].cloneNode(true);c.classList.add('ativo');c.removeAttribute('data-n');
        c.setAttribute('aria-hidden','true');c.setAttribute('inert','');[].forEach.call(c.querySelectorAll('.oculto'),function(x){x.classList.remove('oculto')});
        [].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});m.insertBefore(c,m.firstChild);m.onclick=function(){escolherQuadro(+m.dataset.k)}});
      marcarIndice();return}
    var h='',sec=-1;
    qs.forEach(function(q,k){var x=infos[k];
      if(secDe[k]!==sec){sec=secDe[k];h+='<div class="secao-i'+(camSec[sec]?' aprof':'')+'">'+(nomeSec[sec]&&/^Seção/.test(((qs[k].querySelector('.ses')||{}).textContent||''))?'Seção '+sec+' · '+nomeSec[sec]:(nomeSec[sec]||''))+(camSec[sec]?SELO_CURTO:'')+'</div>'}
      var sub=x.tipo==='gab'||x.tipo==='div';
      if(filtro==='tit'&&['tit','te','ex','ga'].indexOf(x.tipo)<0)return;
      if(filtro!=='tudo'&&filtro!=='tit'&&x.tipo!==filtro)return;
      var r=x.rotulo||ROT[x.tipo];
      h+='<button class="item k-'+x.tipo+(sub?' sub':'')+'" data-k="'+k+'"><span class="n">'+(q.dataset.n||'§')+'</span><span>'+(r&&!sub?'<span class="k">'+r+'</span>':'')+
        '<span class="t">'+(sub&&r?r+' · ':'')+x.titulo+'</span></span></button>'});
    rolar.innerHTML=h||'<p class="vazio">Nada com esse filtro nesta aula.</p>';
    [].forEach.call(rolar.querySelectorAll('.item'),function(b){b.onclick=function(){escolherQuadro(+b.dataset.k)}});marcarIndice()}
  function marcarIndice(){if(!gav)return;
    [].forEach.call(rolar.querySelectorAll('[data-k]'),function(b){var k=+b.dataset.k;b.classList.toggle('atual',k===i);b.classList.toggle('visto',!!vistos[k]&&k!==i);
      if(k===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    var a=rolar.querySelector('[data-k].atual');if(a&&gav.classList.contains('ver')){var r=a.getBoundingClientRect(),c=rolar.getBoundingClientRect();if(r.top<c.top||r.bottom>c.bottom)rolar.scrollTop+=r.top-c.top-c.height/3}}
  function escolherQuadro(k){ir(k,1,true);if(!document.body.classList.contains('fixo'))fecharIndice()}
  function abrirIndice(){if(!gav)return;if(raiz.classList.contains('geral'))geral();gav.classList.add('ver');gav.removeAttribute('inert');gav.setAttribute('aria-hidden','false');
    document.getElementById('bInd').setAttribute('aria-expanded','true');if(alca)alca.classList.remove('ver');marcarIndice();
    var a=rolar.querySelector('.atual')||rolar.querySelector('button,a');if(a)a.focus({preventScroll:true})}
  function fecharIndice(){if(!gav||!gav.classList.contains('ver'))return;var volta=gav.contains(document.activeElement);
    gav.classList.remove('ver');gav.setAttribute('inert','');gav.setAttribute('aria-hidden','true');document.getElementById('bInd').setAttribute('aria-expanded','false');
    document.body.classList.remove('fixo');gav.querySelector('.fixar').setAttribute('aria-pressed','false');if(volta)document.activeElement.blur();ajustarRadicais(qs[i])}
  function alternarIndice(){if(gav)gav.classList.contains('ver')?fecharIndice():abrirIndice()}
  // "Continuar de onde parou" no início e os quadros vistos de cada aula (calculo-quadros, {"T14-EE":"1-7,9"}), para o percentual em
  // "Aulas e exercícios" (pedido do professor, 12/11/2026: com várias seções, "vista" por ter aberto uma não servia). Só neste navegador.
  var chaveAula=(location.pathname.match(/(T\d\d[a-z]?-[A-Z]{2,3})\.html$/)||[])[1],vistosSalvos={};
  if(!lista&&chaveAula){vistosSalvos=Memoria.vistos(chaveAula);Memoria.gravar(Memoria.chave('vistas'),null);
    qs.forEach(function(q,k){if(q.dataset.n&&vistosSalvos[q.dataset.n])vistos[k]=1})}
  var gu=0;function guardarUltima(){if(chaveAula&&qs[i].dataset.n)vistosSalvos[qs[i].dataset.n]=1;clearTimeout(gu);gu=setTimeout(function(){try{var m=location.pathname.match(/(T\d\d[a-z]?)-([A-Z]{2,3})\.html$/);if(!m)return;
    Memoria.gravarVistos(chaveAula,vistosSalvos);
    var s=secDe[i];Memoria.gravarJSON(Memoria.chave('ultima'),{u:'aulas/'+m[1]+'-'+m[2]+'.html',h:qs[i].dataset.n||'s'+s,cod:m[1],
      tit:document.title.replace(/^T\d\d[a-z]?\s*/,''),n:qs[i].dataset.n||'',tot:numerados,sec:nomeSec[s]&&s?'Seção '+s+': '+nomeSec[s]:''})}catch(e){}},400)}
  function bordaEsquerda(e){if(!alca||gav.classList.contains('ver')||raiz.classList.contains('geral'))return;
    if(e.clientX<14){alca.classList.add('ver');clearTimeout(ta);ta=setTimeout(function(){alca.classList.remove('ver')},2000)}}
  function pintarProg(){if(!prog)return;[].forEach.call(prog.children,function(t){var s=+t.dataset.s,ks=[];secDe.forEach(function(x,k){if(x===s)ks.push(k)});
    var f=i>ks[ks.length-1]?1:i<ks[0]?0:(i-ks[0]+1)/ks.length;t.firstChild.style.width=(f*100)+'%'})}
  // Quadro moderno (etapa 5, 12/11/2026): a seção no pé do quadro, ao lado do tópico (tema.css, .pe>span[data-sec]).
  if(!lista)qs.forEach(function(q,k){var h=q.querySelector('.pe>span');if(h&&secReal[secDe[k]])h.dataset.sec='Seção '+secDe[k]+': '+nomeSec[secDe[k]]});
  // Seção de aprofundamento (21/11/2026, docs/planejamento-aprofundamento.md): nos quadros .aprof, o nome da seção num span com o
  // livro antes (o ::after do data-sec fica sem conteúdo no tema.css), para o ícone e o aria-label "aprofundamento". A palavra
  // "Aprofundamento" (.pe-aprof) só aparece no papel (impressao.css, etapa 3, 22/11/2026).
  if(!lista)qs.forEach(function(q){var h=q.classList.contains('aprof')&&q.querySelector('.pe>span[data-sec]');if(!h)return;
    var s=document.createElement('span');s.className='pe-sec';
    s.innerHTML=' · <svg class="ic-livro" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="aprofundamento"><path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z"/><path d="M12 6.5v13"/></svg><span class="pe-aprof">Aprofundamento · </span>';
    s.appendChild(document.createTextNode(h.dataset.sec));h.appendChild(s)});
  if(!lista&&qs.length){
    infos=qs.map(infoDe);
    var por={};secDe.forEach(function(s){por[s]=(por[s]||0)+1});
    prog=document.createElement('div');prog.className='prog';prog.setAttribute('aria-hidden','true');
    prog.innerHTML=Object.keys(por).map(function(s){return '<div class="tr'+(camSec[s]?' aprof':'')+'" data-s="'+s+'" style="flex:'+por[s]+'"><i></i><span>'+(nomeSec[s]?'Seção '+s+': '+nomeSec[s]:'')+'</span></div>'}).join('');
    document.body.appendChild(prog);
    var te=document.querySelector('.divisor .tit'),tit=document.title;
    if(te){te=te.cloneNode(true);[].forEach.call(te.querySelectorAll('br'),function(b){b.replaceWith(' ')});tit=te.textContent.replace(/\s+/g,' ').trim()}
    gav=document.createElement('aside');gav.className='indice';gav.id='indice';gav.setAttribute('aria-label','Índice da aula');gav.setAttribute('aria-hidden','true');gav.setAttribute('inert','');
    var pe=document.getElementById('pe-indice');
    gav.innerHTML='<header><div class="l1"><span class="cod">'+cod+'</span><span class="tt"></span>'+
      '<button class="ib fixar" aria-pressed="false" title="Fixar ao lado do quadro" aria-label="Fixar ao lado do quadro"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg></button>'+
      '<button class="ib fechar" title="Fechar (Esc)" aria-label="Fechar o índice">✕</button></div>'+
      '<div class="abas" role="tablist"><button role="tab" aria-selected="true" data-aba="aula">Nesta aula</button><button role="tab" aria-selected="false" data-aba="minis">Miniaturas</button><button role="tab" aria-selected="false" data-aba="todas">Todas as aulas</button></div>'+
      '<div class="filtros"><button aria-pressed="true" data-f="tudo">Tudo</button><button aria-pressed="false" data-f="tit">Só títulos</button><button aria-pressed="false" data-f="sv">Sua vez</button><button aria-pressed="false" data-f="te">Teoremas</button><button aria-pressed="false" data-f="ex">Exemplos</button></div></header>'+
      '<div class="rolar"></div><footer>'+(pe?pe.innerHTML:'')+'</footer>';
    gav.querySelector('.tt').textContent=tit.replace(/^T\d\d[a-z]?\s*/,'');
    document.body.appendChild(gav);rolar=gav.querySelector('.rolar');
    var veuI=document.createElement('div');veuI.className='veu-i';document.body.appendChild(veuI);veuI.onclick=fecharIndice;
    alca=document.createElement('button');alca.className='alca';alca.textContent='Índice';alca.setAttribute('aria-label','Abrir o índice da aula');alca.tabIndex=-1;
    document.body.appendChild(alca);alca.onclick=abrirIndice;
    gav.querySelector('.fechar').onclick=fecharIndice;
    // No celular, arrastar o índice para a esquerda o fecha (12/11/2026).
    (function(){var x0=null,y0=0;gav.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
      gav.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
        if(dx<-60&&Math.abs(dx)>1.5*Math.abs(dy))fecharIndice()},{passive:true})})();
    gav.querySelector('.fixar').onclick=function(){var f=document.body.classList.toggle('fixo');this.setAttribute('aria-pressed',f);ajustarRadicais(qs[i])};
    [].forEach.call(gav.querySelectorAll('.abas button'),function(b){b.onclick=function(){aba=b.dataset.aba;
      [].forEach.call(gav.querySelectorAll('.abas button'),function(o){o.setAttribute('aria-selected',o===b)});montarIndice()}});
    [].forEach.call(gav.querySelectorAll('.filtros button'),function(b){b.onclick=function(){filtro=b.dataset.f;
      [].forEach.call(gav.querySelectorAll('.filtros button'),function(o){o.setAttribute('aria-pressed',o===b)});montarIndice()}});
    document.getElementById('bInd').onclick=alternarIndice;
    // Miniaturas e quadros do índice seguem o modo e as cores: refeitas quando as preferências mudam.
    document.addEventListener('preferencias',function(){if(aba==='minis')montarIndice()});
    montarIndice();
  }
// ── tema/js/06-listas.js: Links "de onde vim" da aula; listas e módulos: feitas, índice da página, índice dos quadros.
  // Aula: os links dos quadros para a revisão da base e as demonstrações levam de onde vieram (?de=T14-EE.7), e o módulo mostra
  // "Voltar ao quadro" (etapa 2, 12/11/2026).
  if(!lista){var curso=(location.pathname.match(/-([A-Z]{2,3})\.html$/)||[])[1];
    if(cod&&curso)qs.forEach(function(q){if(!q.dataset.n)return;[].forEach.call(q.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href');
      if(!/(^|\/)(base|complementar)\/[BC]\d\d[a-z]?\.html/.test(h))return;var k=h.search(/#|$/);
      a.setAttribute('href',h.slice(0,k)+(h.slice(0,k).indexOf('?')<0?'?':'&')+'de='+cod+'-'+curso+'.'+q.dataset.n+h.slice(k))})})}

  // Listas e módulos (etapa 2, 12/11/2026, do mock em ../mock-layout/doc.html).
  // O nome da questão ("Questão 3"): só o texto do título, sem a seta de recolher, o nível e o "Marcar feita" (13/11/2026: o índice
  // lia o primeiro nó do título e, com a seta na frente, ficou em branco).
  function tituloQ(h){var s='';[].forEach.call(h.childNodes,function(n){if(n.nodeType===3)s+=n.textContent});return s.trim()}
  var gl=null,grupos=[];
  function grupoDe(q){for(var k=0;k<grupos.length;k++)if(grupos[k].q===q)return grupos[k];return null}
  function marcarGL(){if(!gl)return;var r=gl.querySelector('.rolar');
    [].forEach.call(r.querySelectorAll('.item'),function(b){var at=+b.dataset.k===i;b.classList.toggle('atual',at);if(at)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
    var a=r.querySelector('.atual');if(a&&gl.classList.contains('ver')){var x=a.getBoundingClientRect(),c=r.getBoundingClientRect();if(x.top<c.top||x.bottom>c.bottom)r.scrollTop+=x.top-c.top-c.height/3}}
  function abrirGL(){if(!gl)return;montarGL();gl.classList.add('ver');gl.removeAttribute('inert');gl.setAttribute('aria-hidden','false');
    var b=document.querySelector('.barra [data-v=ind]');if(b)b.setAttribute('aria-expanded','true');marcarGL();var a=gl.querySelector('.atual');if(a)a.focus({preventScroll:true})}
  function fecharGL(){if(!gl||!gl.classList.contains('ver'))return;var volta=gl.contains(document.activeElement);gl.classList.remove('ver');gl.setAttribute('inert','');gl.setAttribute('aria-hidden','true');
    var b=document.querySelector('.barra [data-v=ind]');if(b)b.setAttribute('aria-expanded','false');document.body.classList.remove('fixo');gl.querySelector('.fixar').setAttribute('aria-pressed','false');
    if(volta)document.activeElement.blur()}
  function alternarGL(){if(gl)gl.classList.contains('ver')?fecharGL():abrirGL()}
  function lerFeitas(){return Memoria.lerJSON(chaveFeitas,{})}
  function gravarFeitas(f){Memoria.gravarJSON(chaveFeitas,f)}
  var chaveFeitas=Memoria.chave('feita')+':'+location.pathname.split('/').slice(-2).join('/').replace(/\.html$/,'');
  function tituloQuadro(q,k){var f=q.querySelector('.faixa span'),r=q.querySelector('.bloco>h3 .rot'),h=q.querySelector('.in>h2')||q.querySelector('.bloco>h3 .tt')||q.querySelector('.bloco>h3');
    var t=h?h.cloneNode(true):null;if(t)[].forEach.call(t.querySelectorAll('.rot,.base-etq'),function(x){x.remove()});
    var tt=t?t.textContent.replace(/\s+/g,' ').trim():'';
    return (f&&!/Resolução|Questão|Exercício|Desafio|Revisão|Demonstração|Por que vale/.test(f.textContent)?f.textContent+' · ':'')+(r?r.textContent.trim()+(tt?' · ':''):'')+(tt||(r?'':'Passo '+(k+1)))}
  // No índice do visor, a resolução de uma questão mostra só os passos dela (13/11/2026); as partes do módulo, todas as partes.
  function montarGL(){var f=lerFeitas(),h='',at=grupoDe(qs[i].dataset.q);
    grupos.filter(function(g){return at&&at.art?g===at:!g.art}).forEach(function(g){var ok=g.art&&f[g.art.id];h+='<div class="g'+(ok?' ok':'')+'">'+g.nome+'</div>';
      // Partes da revisão dos módulos (24/11/2026, professor): o número corrido do quadro, o das citações ("C03, quadro 15"), em vez
      // de "1/4"; a posição na parte vai no título do item. Questões e "Por que vale?" seguem com "1/4".
      g.ks.forEach(function(k,j){var c=qs[k].dataset.c,pos=(j+1)+'/'+g.ks.length;
        h+='<button class="item" data-k="'+k+'"'+(c?' title="Quadro '+c+' · '+g.nome+', '+(j+1)+' de '+g.ks.length+'"':'')+'><span class="n">'+(c||pos)+'</span><span class="t"></span></button>'})});
    var r=gl.querySelector('.rolar');r.innerHTML=h;
    [].forEach.call(r.querySelectorAll('.item'),function(b){var k=+b.dataset.k;b.querySelector('.t').textContent=tituloQuadro(qs[k],k);
      b.onclick=function(){var q=qs[k].dataset.q;if(qs[i].dataset.q!==q)abrirLista(q,null,true);ir(k,1,true);if(!document.body.classList.contains('fixo'))fecharGL()}});
    var vis=grupos.filter(function(g){return at&&at.art?g===at:!g.art}),nq=vis.reduce(function(n,g){return n+g.ks.length},0);
    gl.querySelector('footer').textContent=(at&&at.art?at.nome:vis.length+' parte'+(vis.length>1?'s':''))+' · '+nq+' quadro'+(nq>1?'s':'');
    marcarGL()}
  if(lista&&qs.length&&!par.has('conferir')){
    var cab=document.querySelector('.cab-lista'),cabTxt=cab&&cab.querySelector('div>p');
    // Grupos do visor: cada botão "abrir" (questão, parte da revisão, "Por que vale?").
    [].forEach.call(document.querySelectorAll('.resol'),function(r){var q=r.dataset.q,bt=document.querySelector('[data-abre="'+q+'"]'),art=bt&&bt.closest('.questao'),car=bt&&bt.closest('.cartao');
      var nome=art?tituloQ(art.querySelector('h2')):car?car.querySelector('b').textContent.replace(/^Parte (\d+) · .*/,'Parte $1'):'Parte '+q,ks=[];
      qs.forEach(function(s,k){if(s.dataset.q===q)ks.push(k)});grupos.push({q:q,nome:nome,art:art,bt:bt,ks:ks})});
    var codP=((cab&&cab.querySelector('.cod'))||{}).textContent||'',titP=((cab&&cab.querySelector('h1'))||{}).textContent||document.title;
    gl=document.createElement('aside');gl.className='indice';gl.setAttribute('aria-label','Índice dos quadros');gl.setAttribute('aria-hidden','true');gl.setAttribute('inert','');
    gl.innerHTML='<header><div class="l1"><span class="cod"></span><span class="tt"></span>'+
      '<button class="ib fixar" aria-pressed="false" title="Fixar ao lado do quadro" aria-label="Fixar ao lado do quadro"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg></button>'+
      '<button class="ib fechar" title="Fechar (Esc)" aria-label="Fechar o índice">✕</button></div></header><div class="rolar"></div><footer></footer>';
    gl.querySelector('.cod').textContent=codP.split(' · ')[0];gl.querySelector('.tt').textContent=titP;
    document.body.appendChild(gl);var veuG=document.createElement('div');veuG.className='veu-i';document.body.appendChild(veuG);veuG.onclick=fecharGL;
    gl.querySelector('.fechar').onclick=fecharGL;
    (function(){var x0=null,y0=0;gl.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
      gl.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
        if(dx<-60&&Math.abs(dx)>1.5*Math.abs(dy))fecharGL()},{passive:true})})();
    gl.querySelector('.fixar').onclick=function(){this.setAttribute('aria-pressed',document.body.classList.toggle('fixo'));ajustarRadicais(qs[i])};
    // Cartões das partes (revisão, "Por que vale?", demonstrações): a miniatura do primeiro quadro da parte, que também abre a parte
    // (pedido do professor, 12/11/2026).
    // Com a figura da parte desenhada (tema/figuras-partes.js, B06.r1), ela; sem, a miniatura.
    var codM=(((document.querySelector('.cab-lista .cod')||{}).textContent||'').split(' · ')[0]).trim();
    [].forEach.call(document.querySelectorAll('.cartoes .cartao'),function(c){var b=c.querySelector('[data-abre]'),g=b&&grupoDe(b.dataset.abre);if(!g||!g.ks.length)return;
      var fg=window.figura&&codM?figura(codM+'.'+g.q):'';
      if(fg){var cp=document.createElement('div');cp.className='capa-p';cp.setAttribute('aria-hidden','true');cp.innerHTML=fg;c.insertBefore(cp,c.firstChild);cp.onclick=function(){b.click()};return}
      var q=qs[g.ks[0]].cloneNode(true),m=document.createElement('div');m.className='mini-p';m.setAttribute('aria-hidden','true');
      q.classList.add('ativo');q.removeAttribute('data-n');q.removeAttribute('data-q');q.setAttribute('inert','');
      [].forEach.call(q.querySelectorAll('.oculto'),function(x){x.classList.remove('oculto')});[].forEach.call(q.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});
      m.appendChild(q);c.insertBefore(m,c.firstChild);m.onclick=function(){b.click()}});
    // "Marcar feita" em cada questão, guardado no navegador, com o progresso no cabeçalho e no índice da página.
    var qsP=[].slice.call(document.querySelectorAll('main .questao')),item=qsP.length?tituloQ(qsP[0].querySelector('h2')).split(' ')[0].toLowerCase():'';
    var prog=null;
    if(qsP.length&&cabTxt){prog=document.createElement('div');prog.className='progresso';prog.innerHTML='<div class="barra-p"><i style="width:0"></i></div><span></span>';cabTxt.after(prog)}
    function progresso(){if(!prog)return;var f=lerFeitas(),n=qsP.filter(function(q){return f[q.id]}).length,fr=(item==='questão'?'feitas':'feitos');
      prog.querySelector('i').style.width=(100*n/qsP.length)+'%';prog.querySelector('span').textContent=n+' de '+qsP.length+' '+(item==='questão'?'questões':item+'s')+' '+fr}
    qsP.forEach(function(a){var b=document.createElement('button');b.type='button';b.className='feita';a.querySelector('h2').appendChild(b);
      function pinta(){var ok=!!lerFeitas()[a.id];a.classList.toggle('ok',ok);b.textContent=ok?'✓ Feita':'Marcar feita';b.setAttribute('aria-pressed',ok)}
      pinta();b.onclick=function(){var f=lerFeitas();f[a.id]=!f[a.id];if(!f[a.id])delete f[a.id];gravarFeitas(f);pinta();progresso();montarIP()}});
    progresso();
    // Questões que recolhem (13/11/2026, pedido do professor: "quero ter a opção de colapsar qualquer questão", do mock
    // mock-layout/lista-recolher.html): a seta antes de "Questão N" ou a linha do título recolhem e abrem; recolhida, fica só o título,
    // com o "Marcar feita". "Recolher todas" fica acima da primeira. Ir a uma questão (índice da página, #q3) a abre. Guardado por página,
    // à parte das feitas (<disc>-recolhida:<página>).
    (function(){if(!qsP.length)return;var chaveRec=Memoria.chave('recolhida')+chaveFeitas.slice(chaveFeitas.indexOf(':')),rec=Memoria.lerJSON(chaveRec,[]),bt;
      if(!Array.isArray(rec))rec=[];
      function nomeQ(a){return tituloQ(a.querySelector('h2'))}
      function recolher(a,v,quieto){a.classList.toggle('rq-fechada',v);var b=a.querySelector('.rq-seta');b.setAttribute('aria-expanded',!v);b.setAttribute('aria-label',(v?'Abrir a ':'Recolher a ')+nomeQ(a));
        if(quieto)return;rec=qsP.filter(function(x){return x.classList.contains('rq-fechada')}).map(function(x){return x.id});Memoria.gravarJSON(chaveRec,rec.length?rec:null);botao()}
      qsP.forEach(function(a){var h=a.querySelector('h2'),b=document.createElement('button');b.type='button';b.className='rq-seta';
        b.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
        h.insertBefore(b,h.firstChild);h.addEventListener('click',function(e){if(e.target.closest('.feita,a'))return;recolher(a,!a.classList.contains('rq-fechada'))});
        recolher(a,rec.indexOf(a.id)>=0,true)});
      bt=document.createElement('button');bt.type='button';bt.className='rq-tudo';var ln=document.createElement('div');ln.className='rq-linha';ln.appendChild(bt);qsP[0].before(ln);
      function botao(){var todas=qsP.every(function(a){return a.classList.contains('rq-fechada')});bt.textContent=todas?'Abrir todas':'Recolher todas';bt.dataset.abrir=todas?'1':''}
      bt.onclick=function(){var abrir=!!bt.dataset.abrir;qsP.forEach(function(a){recolher(a,!abrir,true)});recolher(qsP[0],!abrir)};botao();
      // "Só o que cai em prova" (etapa 4 do aprofundamento, 22/11/2026; docs/planejamento-aprofundamento.md, proposta 7; mock em
      // ../mock-layout/aprofundamento/listas/): ao lado de "Recolher todas", só na lista com questão de aprofundamento (.aprof-q,
      // posta pela montagem a partir do secao= e da camada da seção). Esconde as de aprofundamento (html.so-nucleo-on), na página, no
      // índice e no "Ir para"; guardado por disciplina (<disc>-so-nucleo), vale para todas as listas dela. "N de M feitas" segue
      // somando todas. Ir a uma questão escondida (pelo endereço #q7) desliga o filtro.
      var aprofs=qsP.filter(function(a){return a.classList.contains('aprof-q')}),chaveSN=Memoria.chave('so-nucleo'),bn=null,av=null;
      function soNucleo(v,quieto){raiz.classList.toggle('so-nucleo-on',v);if(!bn)return;bn.setAttribute('aria-pressed',v);
        av.textContent=v?(aprofs.length===1?'1 questão de aprofundamento escondida':aprofs.length+' questões de aprofundamento escondidas'):'';
        if(!quieto)Memoria.gravar(chaveSN,v?'1':null)}
      if(aprofs.length){bn=document.createElement('button');bn.type='button';bn.className='so-nucleo';bn.textContent='Só o que cai em prova';
        bn.title='Esconde as questões de aprofundamento, para estudar sozinho, fora da prova';
        av=document.createElement('span');av.className='so-nucleo-aviso';av.setAttribute('aria-live','polite');ln.insertBefore(av,bt);ln.appendChild(bn);
        bn.onclick=function(){soNucleo(!raiz.classList.contains('so-nucleo-on'))};soNucleo(Memoria.ler(chaveSN)==='1',true)}
      function abrirPara(id){var a=id&&document.getElementById(id);if(a&&a.classList.contains('aprof-q')&&raiz.classList.contains('so-nucleo-on'))soNucleo(false);
        if(a&&a.classList.contains('rq-fechada'))recolher(a,false)}
      document.addEventListener('click',function(e){var x=e.target.closest('a[href^="#"]');if(x)abrirPara(x.getAttribute('href').slice(1))},true);
      addEventListener('hashchange',function(){abrirPara(location.hash.slice(1))});abrirPara(location.hash.slice(1))})();
    // "Você veio do quadro 7 da T14": ?de=T14-EE.7, posto pelos links dos quadros da aula.
    var de=(par.get('de')||'').match(/^(T\d\d[a-z]?)-([A-Z]{2,3})\.(\d+)$/);
    if(de&&cab){var v=document.createElement('div');v.className='vindo';v.innerHTML='<span></span><a></a>';
      v.firstChild.textContent='Você veio do quadro '+de[3]+' do '+de[1]+'.';v.lastChild.textContent='‹ Voltar ao quadro';
      v.lastChild.setAttribute('href','../aulas/'+de[1]+'-'+de[2]+'.html#'+de[3]);(prog||cabTxt||cab.firstChild).after(v)}
    // Índice da página: seções e questões; aparece quando o cabeçalho sai de vista.
    var ip=document.createElement('nav');ip.className='rail rail-pag';ip.setAttribute('aria-label','Índice da página');
    var bi=document.createElement('button');bi.type='button';bi.className='b-rail';bi.setAttribute('aria-expanded','false');
    bi.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Índice';
    document.body.appendChild(ip);document.body.appendChild(bi);
    // Questão de aprofundamento (etapa 4, 22/11/2026): no índice, o livro do selo depois do nome, e o item com data-camada.
    function itemQ(q,f){var a=document.createElement('a');a.className='q'+(f[q.id]?' ok':'');a.href='#'+q.id;a.dataset.id=q.id;a.textContent=tituloQ(q.querySelector('h2'));
      var lv=q.classList.contains('aprof-q')&&q.querySelector('h2 .selo-curto .ic-livro');
      if(lv){a.dataset.camada='aprofundamento';a.title='Para estudar sozinho, fora da prova';a.appendChild(lv.cloneNode(true))}return a}
    function montarIP(){var f=lerFeitas(),n=qsP.filter(function(q){return f[q.id]}).length;ip.innerHTML='<h2>Nesta página</h2>';
      if(qsP.length){var pl=document.createElement('div');pl.className='prog-l';pl.innerHTML='<span></span><div class="barra-p"><i></i></div>';
        pl.firstChild.textContent=n+' de '+qsP.length+(item==='questão'?' feitas':' feitos');pl.querySelector('i').style.width=(100*n/qsP.length)+'%';ip.appendChild(pl)}
      [].forEach.call(document.querySelectorAll('main>.parte-base,main>.questao'),function(s){
        if(s.classList.contains('parte-base')){var a=document.createElement('a');a.className='s';a.href='#'+s.id;a.dataset.id=s.id;a.textContent=s.querySelector('h2').textContent;ip.appendChild(a);
          [].forEach.call(s.querySelectorAll('.questao'),function(q){ip.appendChild(itemQ(q,f))})}
        else ip.appendChild(itemQ(s,f))});
      marcarIP()}
    var atualIP='';function marcarIP(){[].forEach.call(ip.querySelectorAll('a[data-id]'),function(a){a.classList.toggle('atual',a.dataset.id===atualIP)})}
    montarIP();
    if(window.IntersectionObserver&&cab){
      new IntersectionObserver(function(es){var fora=!es[0].isIntersecting;ip.classList.toggle('ver',fora);bi.classList.toggle('ver',fora);if(!fora){ip.classList.remove('aberta');bi.setAttribute('aria-expanded','false')}}).observe(cab);
      // Item atual (13/11/2026, professor: o índice "parece que não está indo para o local correto"): o último que já passou do alto
      // da tela, não o que cruza o meio, que marcava a questão de baixo logo depois do salto. Clicar no índice marca o item clicado
      // até a pessoa rolar de novo (no fim da página o item clicado pode não chegar ao alto).
      var alvosIP=[].filter.call(document.querySelectorAll('main .parte-base,main .questao'),function(s){return s.id}),travaIP=false;
      function atualizarIP(){if(travaIP)return;var a='';for(var k=0;k<alvosIP.length;k++){var r=alvosIP[k].getBoundingClientRect();if(!r.height)continue;if(r.top>120)break;a=alvosIP[k].id}
        if(a!==atualIP){atualIP=a;marcarIP()}}
      addEventListener('scroll',atualizarIP,{passive:true});addEventListener('resize',atualizarIP);
      ['wheel','touchstart','keydown'].forEach(function(n){addEventListener(n,function(){travaIP=false},{passive:true})});
      ip.addEventListener('click',function(e){var x=e.target.closest('a[data-id]');if(!x)return;travaIP=true;atualIP=x.dataset.id;marcarIP()});
      atualizarIP()}
    bi.onclick=function(){bi.setAttribute('aria-expanded',ip.classList.toggle('aberta'))};
    ip.addEventListener('click',function(e){if(e.target.closest('a')){ip.classList.remove('aberta');bi.setAttribute('aria-expanded','false')}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ip.classList.contains('aberta')){ip.classList.remove('aberta');bi.setAttribute('aria-expanded','false')}});
  }
  // Complementar e base: "quadro 7" em "Onde você vai usar isto" leva direto ao quadro da aula (o número é o do rodapé, igual nos dois cursos).
  if(lista)[].forEach.call(document.querySelectorAll('.usos li'),function(li){var m=li.textContent.match(/quadros? (\d+)/);if(!m)return;
    [].forEach.call(li.querySelectorAll('a[data-ee],a[data-eq]'),function(a){['data-ee','data-eq'].forEach(function(n){var v=a.getAttribute(n);if(v&&v.indexOf('#')<0)a.setAttribute(n,v+'#'+m[1])})})});
  document.getElementById('bAnt').onclick=ant;document.getElementById('bPro').onclick=prox;
// ── tema/js/07-toque-teclas.js: Menu que aparece e some, toque e gestos no celular, teclas e cliques.
  Pref.ligar();document.getElementById('bTel').onclick=tela;document.getElementById('bTel').disabled=!podeTela();document.getElementById('bGer').onclick=geral;
  var t;function verMenu(ms){ctl.classList.add('ver');raiz.classList.add('menu-ver');clearTimeout(t);t=setTimeout(esconderMenu,ms||1800)}
  // Ao sumir, o menu tira a seleção do botão clicado com o mouse ou tocado (antes, ela o mantinha aceso), mas não a de quem
  // chegou ao botão pela tecla Tab: para esse, o menu segue à vista enquanto o botão estiver selecionado.
  var teclado=false;
  // Aparelho só de toque (15/11/2026): a classe toque vem já ao abrir, e não só depois do primeiro toque; antes, o primeiro toque
  // acertava os botões do menu ainda escondido (o "Índice" abria direto, sem o menu à vista).
  if(window.matchMedia&&matchMedia('(hover: none) and (pointer: coarse)').matches)raiz.classList.add('toque');
  document.addEventListener('keydown',function(e){if(e.key==='Tab')teclado=true},true);
  document.addEventListener('mousedown',function(){teclado=false},true);
  // Com o mouse em cima do menu, ele não some (pedido do professor, 12/11/2026: sumia ao trocar de quadro pelo botão ›). No toque, o
  // :hover fica preso no último botão tocado, por isso a regra vale só fora do toque.
  // A barra do topo (barra comum, 13/11/2026) aparece e some com o menu: o mouse em cima dela, o foco dentro dela ou o painel de
  // aparência aberto também seguram os dois.
  var barraTopo=document.querySelector("header.topo");
  function segura(){var ap=document.getElementById('aparencia');return (barraTopo&&(barraTopo.contains(document.activeElement)||(!raiz.classList.contains("toque")&&barraTopo.matches(":hover"))))||(ap&&!ap.hidden)}
  function esconderMenu(){if(segura()){clearTimeout(t);t=setTimeout(esconderMenu,1800);return}
    if(!raiz.classList.contains('toque')&&ctl.matches(':hover')){clearTimeout(t);t=setTimeout(esconderMenu,1800);return}
    clearTimeout(t);ctl.classList.remove('ver');raiz.classList.remove('menu-ver');if(!teclado&&ctl.contains(document.activeElement))document.activeElement.blur()}
  // No toque, o Safari do iOS dispara um mousemove de imitação depois de cada toque: ele não pode reabrir o menu.
  var ultimoToque=0;
  document.addEventListener('mousemove',function(e){if(Date.now()-ultimoToque>1500){verMenu();bordaEsquerda(e)}});
  // Celular e tablet (10/11/2026): arrastar para a esquerda avança, para a direita volta. Um toque em qualquer lugar do quadro
  // (desde 15/11/2026; antes, só na faixa de baixo, no meio) mostra o menu; outro toque o esconde (some sozinho em 4 s); arrastar
  // não o mostra. Com o toque, o menu escondido não recebe toques (classe toque em <html>, ver tema.css) e o foco num botão não o
  // mantém aceso.
  // Não vale sobre controles (deslizador, sólido 3D, botões, links), que têm o seu próprio arrasto.
  // No Safari do iOS, se o navegador toma o arrasto (rolagem, zoom), o toque acaba em touchcancel, sem touchend: por isso
  // o arrasto horizontal é segurado no touchmove (preventDefault) e o fim vale tanto no touchend quanto no touchcancel.
  // Gestos (12/11/2026, pedido do professor): puxar para baixo fecha a resolução ou a parte (listas e módulos) e, na aula, volta a
  // "Aulas e exercícios"; o arrasto vertical é segurado, para o navegador não recarregar a página ("puxar para atualizar").
  // No celular de verdade (12/11/2026), o navegador tomava o arrasto nos primeiros pixels e cortava o toque (touchcancel) antes do
  // puxão longo: o arrasto passa a ser segurado desde o primeiro movimento (a aula e o visor não rolam), e vale o maior puxão visto.
  var tx=null,ty=0,lx=0,ly=0,horiz=false,vert=false,maxdy=0,engolir=false;
  [ctl,barraTopo].forEach(function(el){if(el)el.addEventListener('click',function(e){if(engolir){engolir=false;e.preventDefault();e.stopPropagation()}},true)});
  document.addEventListener('touchstart',function(e){
    ultimoToque=Date.now();raiz.classList.add('toque');tx=null;teclado=false;engolir=false;
    // Toque no menu ou na barra ainda escondidos só os mostra: o clique que viria depois é descartado (engolir), para não
    // acionar um botão que a pessoa não via.
    if(ctl.contains(e.target)||(barraTopo&&barraTopo.contains(e.target))){engolir=!ctl.classList.contains('ver');verMenu(4000);return}
    if(e.touches.length!==1||!aberto()||raiz.classList.contains('geral'))return;
    if(e.target.closest&&e.target.closest('svg[data-pego]'))return;
    if(e.target.closest&&e.target.closest('input,select,button,a,.cena,.ctl,.barra,.controles,.indice,.alca,table.lig tr[data-x],.pts-tab'))return;
    if(gav&&gav.classList.contains('ver')&&!document.body.classList.contains('fixo'))return;
    tx=lx=e.touches[0].clientX;ty=ly=e.touches[0].clientY;horiz=false;vert=false;maxdy=0;
  },{passive:true});
  document.addEventListener('touchmove',function(e){
    if(tx===null)return;
    if(e.touches.length!==1){tx=null;return}
    lx=e.touches[0].clientX;ly=e.touches[0].clientY;
    if(!horiz&&!vert&&Math.abs(lx-tx)>10&&Math.abs(lx-tx)>Math.abs(ly-ty))horiz=true;
    if(!horiz&&!vert&&ly-ty>10&&ly-ty>Math.abs(lx-tx))vert=true;
    maxdy=Math.max(maxdy,ly-ty);
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  function fimToque(e){
    ultimoToque=Date.now();
    if(tx===null)return;
    if(e.changedTouches&&e.changedTouches.length){lx=e.changedTouches[0].clientX;ly=e.changedTouches[0].clientY}
    var dx=lx-tx,dy=ly-ty;tx=null;
    // Arrastar para o lado troca o quadro; se o menu estava à vista, ele continua (antes sumia a cada troca).
    if(Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(dy)){var via=ctl.classList.contains('ver');if(dx<0)prox();else ant();if(via)verMenu(4000)}
    else if(lista&&Math.max(dy,maxdy)>70&&Math.max(dy,maxdy)>1.5*Math.abs(dx)){if(gl&&gl.classList.contains('ver'))fecharGL();else fecharLista()}
    // Na aula, puxar para baixo fecha a aula e volta ao tópico em "Aulas e exercícios" (pedido do professor, 12/11/2026); o puxão é
    // mais longo que nas listas, para não sair por engano.
    else if(!lista&&Math.max(dy,maxdy)>100&&Math.max(dy,maxdy)>1.8*Math.abs(dx))location.href=sair;
    else if(e.type==='touchend'&&Math.abs(dx)<12&&Math.abs(dy)<12){
      // Um toque em qualquer lugar fora dos controles mostra o menu e a barra; outro toque os esconde (professor, 15/11/2026: "as
      // barras só tem aparecido em ponto específico da tela"; substitui a faixa de baixo, no meio, de 10/11/2026).
      if(ctl.classList.contains('ver'))esconderMenu();else verMenu(4000)}
  }
  document.addEventListener('touchend',fimToque,{passive:true});
  document.addEventListener('touchcancel',fimToque,{passive:true});

  // Esc fecha a aula como fecha a lista e o módulo (23/11/2026, professor: "esc fecha aqui, não nas aulas"; "deveria fechar em
  // todos"). Antes, vê na fase de captura se algum painel estava aberto: o Esc que fecha a Aparência, o "Ir para", a impressão
  // ou o uso offline não fecha também a aula (os painéis fecham nos próprios ouvintes, antes deste).
  var escDePainel=false;
  document.addEventListener('keydown',function(e){if(e.key==='Escape')escDePainel=irAberto()||
    !!document.querySelector('#aparencia:not([hidden]),#offp:not([hidden]),.imp-veu:not([hidden])')},true);
  document.addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    // Com o painel "Ir para" aberto, as teclas são dele (07b-ir-para.js).
    if(irAberto())return;
    var k=e.key;
    // Com a resolução fechada, a página rola normalmente: só valem M e I.
    if(Pref.tecla(e))return;
    if(!aberto()){if(k==='i'||k==='I')location.href=indice;return}
    // Índice retrátil da aula: I abre e fecha, Esc fecha; aberto (e não fixado), as setas para cima e para baixo andam pela lista.
    if(gav){var dentro=e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]');if(dentro)return;
      var ab=gav.classList.contains('ver');
      if(k==='i'||k==='I'){e.preventDefault();alternarIndice();return}
      if(k==='Escape'&&ab){fecharIndice();return}
      if((k==='Backspace'||(k==='Escape'&&!escDePainel))&&!ab){e.preventDefault();location.href=sair;return}
      if(ab&&gav.contains(document.activeElement)&&(k==='Enter'||k===' '))return;
      if(ab&&!document.body.classList.contains('fixo')&&(k==='ArrowUp'||k==='ArrowDown')){e.preventDefault();
        var bs=[].slice.call(gav.querySelectorAll('.rolar button,.rolar a')),p=bs.indexOf(document.activeElement),
          nx=bs[Math.max(0,Math.min(bs.length-1,p+(k==='ArrowDown'?1:-1)))];if(nx)nx.focus();return}}
    if(lista&&k==='Escape'){if(gl&&gl.classList.contains('ver'))fecharGL();else fecharLista();return}
    if(lista&&(k==='i'||k==='I')){e.preventDefault();alternarGL();return}
    if(lista&&(k==='Home'||k==='End'||k==='v'||k==='V'||k==='f'||k==='F'))return;
    if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'||k===' '){e.preventDefault();prox()}
    else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();ant()}
    else if(k==='Home')ir(0);else if(k==='End')ir(qs.length-1,maxPasso(qs[qs.length-1]));
    else if(k==='f'||k==='F')tela();else if(k==='v'||k==='V')geral();
    else if(k==='+'||k==='='){e.preventDefault();ajustar(1)}else if(k==='-'){e.preventDefault();ajustar(-1)}
    else if(k==='r'||k==='R')voltarAoPasso();
    else if(k>='1'&&k<='9')escolher(+k-1);
  });
  qs.forEach(function(q,k){q.addEventListener('click',function(e){
    if(raiz.classList.contains('geral')){raiz.classList.remove('geral');ir(k,1,true)}
  })});

// ── tema/js/07b-ir-para.js: O "Ir para" na aula, na lista e no módulo, e a roda do mouse na aula e no visor.
  // Fica depois de 07 e antes de 08 (que fecha o escopo comum): o "b" põe a parte nessa ordem na junção do tema.js.
  // Planejamento: docs/planejamento-navegacao.md, aprovado pelo professor em 13/11/2026 ("Aprovar tudo").
  // O painel em si é o da barra do topo (tema/paginas/barra.js, window.IrPara, comum a todas as páginas desde a barra comum,
  // docs/planejamento-barra.md); aqui ficam só as partes que dependem dos quadros.
  // Com o "Ir para" ou o painel de impressão abertos, as teclas e a roda são deles.
  function irAberto(){return (!!window.IrPara&&IrPara.aberto())||(!!window.Impressao&&Impressao.aberto())}
  // Para a impressão (impressao.js): com html.imprimindo, todas as animações vão ao estado da visão geral (02-animacoes.js).
  window.Quadros={repintar:function(){pintarAnimacoes()}};
  if(window.IrPara){
    // Ao abrir: fecha o índice e a visão geral e marca a seção atual da aula.
    IrPara.aoAbrir(function(p){
      if(gav&&gav.classList.contains('ver')&&!document.body.classList.contains('fixo'))fecharIndice();
      if(raiz.classList.contains('geral'))geral();
      if(!lista)[].forEach.call(p.querySelectorAll('[data-sec]'),function(a){var at=+a.dataset.sec===secDe[i];a.classList.toggle('atual',at);
        if(at)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})});
    // Link para a própria lista ou módulo (#q3, #revisao) com o visor aberto: fecha o visor.
    IrPara.aoInterno(function(){if(lista&&document.body.classList.contains('visor-aberto'))fecharLista()});
    // "Ir ao quadro": o número do rodapé, o mesmo do endereço (T14-EE.html#7).
    var fq=document.querySelector('.ip-quadro');
    if(fq)fq.addEventListener('submit',function(e){e.preventDefault();var v=(fq.querySelector('input').value||'').trim();
      if(!qs.some(function(q){return q.dataset.n===v})){fq.classList.add('erro');return}
      fq.classList.remove('erro');IrPara.fechar(true);location.hash='#'+v});
  }

  // Roda do mouse: na aula e no visor aberto, troca o quadro (para baixo ou dois dedos para a esquerda: ›; para cima ou para a
  // direita: ‹). Três modos, no painel Aparência (leitura-roda, preferencias.js):
  //   contínua (o padrão, 14/11/2026, pedido do professor: "a roda tem como funcionar de forma contínua? Com inércia?"): a soma do
  //     deslocamento dá um passo a cada 120 px, com a inércia do trackpad: um giro curto avança um quadro, uma lançada avança vários,
  //     desacelerando com ela; no máximo um passo a cada 100 ms; trocar de sentido zera a soma;
  //   um por giro: a soma passa de 50 px, dá um passo e trava até a roda ficar 180 ms parada (a inércia não dá outro passo);
  //   desligada.
  // Em todos, a roda com "cliques" (deltaMode de linhas, ou passos inteiros de 100 px ou mais) dá um passo por clique, no máximo um a
  // cada 100 ms. Sobre um deslizador, muda o valor dele (como + e -). Não mexe: com Ctrl ou Cmd (zoom), sobre um sólido 3D (a roda
  // aproxima), dentro do índice, da busca, do painel ou de uma caixa que rola, na visão geral. Na aula, para nas pontas; no visor,
  // nunca fecha a resolução nem passa para a questão ou a parte seguinte (só ›, Esc e o toque fazem isso).
  var rAcc=0,rTrava=false,rQuieto=0,rUltimo=0,RODA_PASSO=120,RODA_GIRO=50,RODA_INTERVALO=100;
  function rolavel(el,dx,dy){for(;el&&el!==document.body&&el!==raiz;el=el.parentElement){var cs=getComputedStyle(el);
      if(dy&&/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1&&(dy<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1))return true;
      if(dx&&/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1&&(dx<0?el.scrollLeft>0:el.scrollLeft+el.clientWidth<el.scrollWidth-1))return true}
    return false}
  function rodaPasso(s,controle){
    if(controle){var l=controlesAtivos(),n=l.findIndex(function(o){return o.a.entradas&&o.a.entradas[o.c.nome]===controle});if(n<0)return;
      if((qs[i].escolhido||0)!==n)escolher(n);ajustar(-s);return}
    if(s<0){ant();return}
    // Avança só dentro da aula, da questão ou da parte aberta.
    if(passo<maxPasso(qs[i])||(i<qs.length-1&&mesma(i+1)))prox()}
  // O leitor fica só onde a roda troca o quadro: na aula, no body (a página não rola); nas listas e nos módulos, em cada visor
  // (.resol). Preso ao documento inteiro e sem modo passivo, ele fazia toda rolagem das listas esperar o JavaScript (Safari, 14/11/2026).
  function aoGirar(e){
    if(raiz.dataset.roda==='desligada'||e.ctrlKey||e.metaKey||!qs.length||!aberto()||irAberto())return;
    if(raiz.classList.contains('geral')||document.body.classList.contains('busca-aberta'))return;
    if(gav&&gav.classList.contains('ver')&&!document.body.classList.contains('fixo'))return;
    var t=e.target.closest?e.target:e.target.parentElement;if(!t||t.closest('.cena,.indice,.busca-sobre,.ip-veu,.ctl'))return;
    var linhas=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1,dx=e.deltaX*linhas,dy=e.deltaY*linhas,d=Math.abs(dy)>=Math.abs(dx)?dy:dx;
    if(!d||rolavel(t,Math.abs(dx)>Math.abs(dy)?dx:0,Math.abs(dy)>=Math.abs(dx)?dy:0))return;
    e.preventDefault();
    var controle=t.closest('input[type=range]'),s=d>0?1:-1;
    clearTimeout(rQuieto);rQuieto=setTimeout(function(){rTrava=false;rAcc=0},180);
    var agora=Date.now();
    if(e.deltaMode===1||e.deltaMode===2||(Math.abs(d)>=100&&Math.round(d)===d)){if(agora-rUltimo<RODA_INTERVALO)return;rUltimo=agora;rodaPasso(s,controle);return}
    if(raiz.dataset.roda==='giro'){if(rTrava)return;rAcc+=d;if(Math.abs(rAcc)>=RODA_GIRO){rodaPasso(rAcc>0?1:-1,controle);rTrava=true;rAcc=0}return}
    // Contínua: a inércia segue dando passos; a sobra fica para o passo seguinte, e trocar de sentido recomeça a soma.
    if(rAcc&&(rAcc>0)!==(d>0))rAcc=0;
    rAcc+=d;
    if(Math.abs(rAcc)>=RODA_PASSO&&agora-rUltimo>=RODA_INTERVALO){rUltimo=agora;var sg=rAcc>0?1:-1;rAcc-=sg*RODA_PASSO;
      if(Math.abs(rAcc)>RODA_PASSO)rAcc=sg*RODA_PASSO;rodaPasso(sg,controle)}
  }
  (lista?[].slice.call(document.querySelectorAll('.resol')):[document.body]).forEach(function(x){x.addEventListener('wheel',aoGirar,{passive:false})});
// ── tema/js/08-endereco-conferir.js: Endereço (#7, #s2), parâmetros (?abrir, ?inteiro) e a conferência automática (?conferir).
  // Aula: #7 é o quadro de rodapé 7, #s2 a abertura da Seção 2 (12/11/2026); nas listas, a posição, como antes.
  function doEndereco(){var hs=decodeURIComponent(location.hash.slice(1));
    if(lista){var h=parseInt(hs,10);return h>0?h-1:0}
    if(/^s\d+$/.test(hs))return qs.findIndex(function(q,k){return q.classList.contains('divisor')&&secDe[k]===+hs.slice(1)});
    if(/^\d+$/.test(hs))return qs.findIndex(function(q){return q.dataset.n===hs});
    return -1}
  if(qs.length)ir(Math.max(0,doEndereco()),1,true);
  // Link para outro quadro da mesma aula (#12, #s2): vai até ele sem recarregar.
  if(!lista)window.addEventListener('hashchange',function(){var k=doEndereco();if(k>=0&&k!==i)ir(k,1,true)});
  // ?inteiro abre o quadro do endereço (#16) com todos os passos (para conferir em captura).
  if(!lista&&qs.length&&par.has('inteiro')){ir(i,maxPasso(qs[i]),true);animacoes.forEach(function(a){parar(a);a.passo=0});pintar()}
  // ?abrir=3 abre a resolução da questão 3; ?abrir=3.2 abre o quadro 2 dela com todos os passos (para conferir em captura).
  if(lista&&par.get('abrir')){var ab=par.get('abrir').split('.');abrirLista(ab[0]);
    if(ab[1]){var alvo=qs.findIndex(function(q){return q.dataset.n==='Q'+ab[0]+'.'+ab[1]});if(alvo>=0){ir(alvo,maxPasso(qs[alvo]),true);animacoes.forEach(function(a){parar(a);a.passo=0});pintar()}}}

  // Conferência automática: conteúdo fora do quadro e fórmula com erro
  if(par.has('conferir')){
    if(lista){document.body.classList.add('visor-aberto');[].forEach.call(document.querySelectorAll('.resol'),function(r){r.classList.add('aberta')})}
    document.fonts.ready.then(function(){
      ajustarTudo();
      var r=[],dicas=[];
      qs.forEach(function(q,k){
        qs.forEach(function(x){x.classList.remove('ativo')});q.classList.add('ativo');
        // Transição vazia: um passo sem nada novo, por número pulado ou por estar dentro de um bloco que só aparece depois.
        var ps=[].slice.call(q.querySelectorAll('[data-passo]'));
        for(var pv=2,mx=maxPasso(q);pv<=mx;pv++){if(!ps.some(function(e){if(+e.dataset.passo!==pv)return false;
          for(var a=e.parentElement;a&&a!==q;a=a.parentElement){if(a.dataset.passo&&+a.dataset.passo>pv)return false}return true}))r.push('quadro '+(q.dataset.n||k+1)+': passo '+pv+' não mostra nada novo')}
        // Exemplo passo a passo (17/11/2026, docs/planejamento-ganchos-roteiro-e-passos.md): a conta não fica à vista no passo 1
        // nem entra inteira num passo só. Só nas aulas; `aberto` no bloco dispensa.
        // Número de passo da faixa do roteiro fora do bloco (18/11/2026): o passo é parte do gancho, fica dentro dele.
        if([].some.call(q.querySelectorAll('.rpasso'),function(p){return !p.closest('.bloco')}))r.push('quadro '+(q.dataset.n||k+1)+': número do passo fora do bloco');
        // Título preto (19/11/2026, professor: "ou com ou sem títulos pretos, precisamos de consistencia de layout"): o quadro que é um
        // bloco com título próprio (exemplo, teorema, atenção, gancho) não leva o h2; os outros levam. Só nas aulas.
        if(!lista&&!q.matches('.suavez,.gabarito,.divisor')){var h2=q.querySelector(':scope>.in>h2'),pri=h2?h2.nextElementSibling:q.querySelector(':scope>.in>*');
          // Colunas que começam o quadro contam pelo bloco de dentro (definição ao lado do gráfico, dois teoremas lado a lado).
          var tb=function(b){if(b&&b.classList.contains('col'))return [].map.call(b.children,function(c){return tb(c)||tb(c.firstElementChild)}).join('');
            if(!b||!b.classList.contains('bloco'))return '';var h3=b.querySelector(':scope>h3');if(!h3)return '';
            var tt=h3.querySelector('.tt'),ro=h3.querySelector('.rot');if(!tt&&ro)return /\d$/.test(ro.textContent.trim())?'':ro.textContent.trim();return ((tt||h3).textContent||'').trim()};
          // "Nesta seção", "Resumo" e "Onde está o erro?" marcam a seção ou o tipo do quadro e ficam sempre com o título.
          // Tirar só quando o quadro é um bloco só (professor, 19/11/2026: "título preto só em quadros com blocos bem definidos. se for
          // para marcar a seção, pode ter"): o título que junta vários blocos ("Onde está o erro?", "Dois cuidados") fica.
          var umBloco=pri&&pri.classList.contains('bloco')&&q.querySelectorAll('.bloco').length===1;
          if(h2&&umBloco&&tb(pri)&&!/^(Nesta seção|Resumo|Onde está o erro\?)$/.test(h2.textContent.trim()))r.push('quadro '+(q.dataset.n||k+1)+': título preto e bloco com título (tirar o título preto)');
          if(!h2&&!tb(pri))r.push('quadro '+(q.dataset.n||k+1)+': sem título preto nem bloco com título')}
        if(!lista)[].forEach.call(q.querySelectorAll('.bloco.ex:not(.aberto)'),function(b){
          function pp(e){var m=1;for(var a=e;a&&a!==q;a=a.parentElement)if(a.dataset&&a.dataset.passo)m=Math.max(m,+a.dataset.passo);return m}
          var iguais=[].filter.call(b.querySelectorAll('mo'),function(o){return o.textContent.trim()==='='&&!o.closest('svg')&&!o.closest('h3')});
          if(iguais.filter(function(o){return pp(o)===1}).length>=3)r.push('quadro '+(q.dataset.n||k+1)+': exemplo com a conta à vista no passo 1');
          var por={};[].forEach.call(b.querySelectorAll('p,tr'),function(l){if(l.classList.contains('s')||l.classList.contains('junto')||l.closest('svg'))return;
            if(![].some.call(l.querySelectorAll('mo'),function(o){return o.textContent.trim()==='='&&pp(o)===pp(l)}))return;var v=pp(l);if(v>1)por[v]=(por[v]||0)+1});
          for(var v in por)if(por[v]>=2){r.push('quadro '+(q.dataset.n||k+1)+': exemplo com a conta num passo só (passo '+v+')');break}});
        // Lacunas vazias à vista juntas com larguras diferentes (29/11/2026, revisões do T01 da Matemática I: a largura entregava o
        // tamanho da resposta, em mais de dez quadros): passo a passo, as lacunas visíveis e ainda vazias de cada grupo (a mesma coluna
        // de uma tabela, ou o resto do quadro) têm de ter a mesma largura. Só com "lacunas_iguais" no disciplina.json.
        if(document.documentElement.hasAttribute('data-lacunas-iguais')&&q.querySelector('.lacuna')){
          var els=[].slice.call(q.querySelectorAll('[data-passo],[data-ate]')),mxl=maxPasso(q),ja={};
          for(var pl=1;pl<=mxl;pl++){
            els.forEach(function(e){e.classList.toggle('oculto',+(e.dataset.passo||1)>pl||(!!e.dataset.ate&&pl>+e.dataset.ate))});
            var gr={};[].forEach.call(q.querySelectorAll('.lacuna'),function(l){if(l.closest('.oculto')||!l.getClientRects().length)return;
              if([].some.call(l.children,function(c){return !c.classList.contains('oculto')}))return;
              var td=l.closest('td'),gq=td?null:(function(){var ps=l.closest('.pistas');if(ps&&[].every.call(ps.querySelectorAll(':scope>.pista'),function(x){return x.querySelectorAll('.lacuna').length<=1}))return ps;return l.closest('p')||q})(),ch=td?('t'+[].indexOf.call(document.querySelectorAll('table'),td.closest('table'))+':'+td.cellIndex):('g'+[].indexOf.call(q.querySelectorAll('*'),gq));
              (gr[ch]=gr[ch]||[]).push(l.getBoundingClientRect().width)});
            for(var g in gr){var w=gr[g];if(w.length<2)continue;var mn=Math.min.apply(null,w),mxw=Math.max.apply(null,w);
              if(mxw>mn*1.06+1){var t='quadro '+(q.dataset.n||k+1)+': lacunas vazias de larguras diferentes (passo '+pl+': '+w.map(function(x){return Math.round(x)}).join(', ')+' px)';
                if(!ja[g]){ja[g]=1;r.push(t)}}}}
          els.forEach(function(e){e.classList.remove('oculto')})}
        [].forEach.call(q.querySelectorAll('.oculto'),function(e){e.classList.remove('oculto')});
        var nome=q.dataset.n||('divisor '+(k+1)),inn=q.querySelector('.in'),qr=q.getBoundingClientRect(),pe=q.querySelector('.pe'),limite=pe?pe.getBoundingClientRect().top-qr.width*0.004:qr.bottom-qr.height*0.035;
        var ult=0,dir=0;[].forEach.call(inn.children,function(c){var b=c.getBoundingClientRect();ult=Math.max(ult,b.bottom);dir=Math.max(dir,b.right)});
        // Espaço livre distribuído (o gráfico e o Venn têm margin:auto e se centram no que sobra, empurrando o resto para o pé): ali
        // há folga de verdade, e a conferência do rodapé não acusa.
        function sobra(inn,qr){var ks=[].filter.call(inn.children,function(c){return c.getClientRects().length}),g=parseFloat(getComputedStyle(inn).rowGap)||0;
          for(var i=1;i<ks.length;i++){if(ks[i].getBoundingClientRect().top-ks[i-1].getBoundingClientRect().bottom>g+qr.width*0.008)return true}return false}
        if(ult>limite+1)r.push('quadro '+nome+': passa da altura em '+((ult-limite)/qr.width*100).toFixed(1)+' cqw');
        // Conteúdo rente ao rodapé (29/11/2026, revisões do T01 da Matemática I: "quase encostando"): folga menor que a pedida no
        // disciplina.json ("folga_rodape", em cqw). Só nas disciplinas que a pedem.
        else if(document.documentElement.dataset.folgaRodape&&!q.matches('.divisor')&&(limite-ult)/qr.width*100<+document.documentElement.dataset.folgaRodape&&!sobra(inn,qr))r.push('quadro '+nome+': rente ao rodapé ('+((limite-ult)/qr.width*100).toFixed(1)+' cqw de folga)');
        // Espaço sobrando embaixo de um quadro com gráfico (19/11/2026, professor: "a figura não pode crescer?"): dica, não problema;
        // o gráfico tinha sido encolhido quando o que passava da altura era o texto. Quadros centrados ficam de fora.
        else if(inn.querySelector('svg.graf')&&!q.classList.contains('centro')&&(limite-ult)/qr.width*100>6)dicas.push('dica: quadro '+nome+': sobram '+((limite-ult)/qr.width*100).toFixed(0)+' cqw embaixo; o gráfico pode crescer');
        // Rótulo da conta que quebra em duas linhas (23/11/2026, professor: "pq o espaço gigante?"): dica, só nas disciplinas com
        // "rotulos_curtos" no disciplina.json (Matemática I); no Cálculo e na ED há rótulos longos de propósito.
        if(document.documentElement.hasAttribute('data-rotulos-curtos'))[].forEach.call(inn.querySelectorAll('table.passos-conta .rt'),function(e){var g=document.createRange();g.selectNodeContents(e.classList.contains('it')?e.lastElementChild:e);
          var rs=[].filter.call(g.getClientRects(),function(x){return x.width>1&&x.height>1}),fim=1e9;
          rs.forEach(function(x){fim=Math.min(fim,x.bottom)});
          if(rs.some(function(x){return x.top>=fim-1}))dicas.push('dica: quadro '+nome+': rótulo da conta em 2 linhas: "'+e.textContent.trim().slice(0,40)+'"')});
        // O <svg> em si entra (23/11/2026: sete fichas com nowrap saíam do quadro sem aviso); só o que está dentro dele fica de fora.
        [].forEach.call(inn.querySelectorAll('*'),function(e){var b=e.getBoundingClientRect();
          if(b.width&&b.right>qr.right-qr.width*0.02&&!(e.parentElement&&e.parentElement.closest('svg'))){r.push('quadro '+nome+': passa da largura <'+e.tagName+'>')}});
        // Fórmula que passa da borda direita do bloco (T27, quadros 7 e 9: o "+ C" na borda), mesmo sem passar do quadro.
        [].forEach.call(inn.querySelectorAll('.bloco math'),function(m){var bl=m.closest('.bloco').getBoundingClientRect(),b=m.getBoundingClientRect();
          if(b.width&&b.right>bl.right-qr.width*0.004){var t='quadro '+nome+': fórmula passa da borda do bloco';if(r.indexOf(t)<0)r.push(t)}});
        [].forEach.call(inn.querySelectorAll('svg.graf'),function(s){var b=s.getBoundingClientRect(),p=s.parentElement.getBoundingClientRect();
          if(b.right>qr.right+1||b.left<qr.left-1)r.push('quadro '+nome+': gráfico fora do quadro');
          var ws=parseFloat(s.style.width);if(ws&&b.width<ws/100*qr.width*0.88)r.push('quadro '+nome+': gráfico encolhido para '+(b.width/qr.width*100).toFixed(0)+' de '+ws+' cqw')});
        // Avisos da montagem do gráfico (data-aviso): campo com escalas diferentes, seta da linha de fase sem espaço (19/11/2026).
        [].forEach.call(inn.querySelectorAll('svg.graf[data-aviso]'),function(s){var t='quadro '+nome+': '+s.dataset.aviso;if(r.indexOf(t)<0)r.push(t)});
        // Número do eixo que a montagem tirou por cruzar com outro (data-escondidos, 30/11/2026, professor: "como, com todas as
        // conferências?"): se o texto do quadro ou um rótulo do desenho cita esse número, o aluno não acha onde ele está no eixo
        // (o −2 da reta-guia do B19, o −1 da imagem no B10). Conta o texto da coluna do gráfico (.pilha), ou do quadro, sem os números dos
        // eixos (.tk); número escrito num rótulo
        // do próprio desenho, como o ponto (0, −1), não conta: o aluno o vê.
        [].forEach.call(inn.querySelectorAll('svg.graf[data-escondidos]'),function(s){
          var cl=(s.closest('.pilha')||inn).cloneNode(true);[].forEach.call(cl.querySelectorAll('.tk'),function(e){e.remove()});
          var txt=cl.textContent.replace(/\u2212/g,'-').replace(/\s+/g,' ').replace(/- /g,'-');
          var nosrot=[].map.call(s.querySelectorAll('text:not(.tk),.lbf'),function(e){return e.textContent}).join(' ').replace(/\u2212/g,'-').replace(/\s+/g,' ').replace(/- /g,'-');
          s.dataset.escondidos.split(' ').forEach(function(n){var m=n.replace(/\u2212/g,'-').replace(/\s+/g,'');
            var re=new RegExp('(^|[^0-9A-Za-z,)])'+m.replace(/[-.]/g,'\\$&')+'(?![0-9A-Za-z])');
            if(re.test(txt)&&!re.test(nosrot)){var t='quadro '+nome+': número do eixo tirado (cruza com o do outro eixo) e citado no quadro: '+n;if(r.indexOf(t)<0)r.push(t)}})});
        // Controle (deslizador) mais largo que a coluna do gráfico: invade o texto ou a borda do bloco, sem passar do quadro (T18, 15/11/2026).
        [].forEach.call(inn.querySelectorAll('.anima .controle'),function(c){var an=c.closest('.anima').getBoundingClientRect(),b=c.getBoundingClientRect();
          if(b.width&&(b.right>an.right+qr.width*0.003||b.left<an.left-qr.width*0.003)){var t='quadro '+nome+': controle passa da coluna do gráfico';if(r.indexOf(t)<0)r.push(t)}});
        [].forEach.call(inn.querySelectorAll('.bloco>h3'),function(h){var alvo=h.querySelector('.tt')||h.querySelector('.rot')||h,rg=document.createRange();rg.selectNodeContents(alvo);
          // Na fonte dos títulos, a caixa do texto é mais alta que a linha: reduz cada caixa à altura da linha, em torno do centro.
          var alt=parseFloat(getComputedStyle(alvo).lineHeight),linhas=0,fim=-1e9;
          var rs=[].slice.call(rg.getClientRects()).filter(function(b){return b.width>0}).map(function(b){var c=(b.top+b.bottom)/2,m=Math.min(b.height,alt)/2;return {top:c-m,bottom:c+m}}).sort(function(a,b){return a.top-b.top});
          rs.forEach(function(b){if(b.top>=fim-1){linhas++;fim=b.bottom}else fim=Math.max(fim,b.bottom)});
          if(linhas>1)r.push('quadro '+nome+': título de bloco em '+linhas+' linhas: '+alvo.textContent.trim().slice(0,50))});
        // Rótulo escondido (display:none, como os números fixos de um gráfico com zoom no plano, 22/11/2026) não conta.
        function rotulos(s,onde){var ts=[].slice.call(s.querySelectorAll('text,.lbf')).filter(function(e){return e.getClientRects().length>0}).map(function(e){
            if(e.classList.contains('lbf')){var g=document.createRange();g.selectNodeContents(e);return {b:g.getBoundingClientRect(),t:e.textContent.trim()}}
            return {b:e.getBoundingClientRect(),t:e.textContent}});
          for(var a=0;a<ts.length;a++)for(var c=a+1;c<ts.length;c++){var A=ts[a].b,B=ts[c].b,lx=Math.min(A.right,B.right)-Math.max(A.left,B.left),ly=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);
            if(lx>2&&ly>4){var m='quadro '+nome+': rótulos sobrepostos'+onde+': '+ts[a].t+' / '+ts[c].t;if(r.indexOf(m)<0)r.push(m)}}
          {var lim=(s.closest('.bloco')||q).getBoundingClientRect();ts.forEach(function(x){if(x.b.right>lim.right||x.b.left<lim.left||x.b.top<lim.top||x.b.bottom>lim.bottom){var m='quadro '+nome+': rótulo sai do '+(s.closest('.bloco')?'bloco':'quadro')+onde+': '+x.t;if(r.indexOf(m)<0)r.push(m)}})}
          // Rótulo do gráfico que passa da borda do desenho: invade a coluna ao lado sem sair do quadro (17/11/2026, B01 da ED,
          // professor: "sobreposição"). Os números e os nomes dos eixos ficam de fora (o nome do eixo x fica depois da seta).
          if(s.classList.contains('graf')||s.classList.contains('flechas')){var sb=s.getBoundingClientRect();[].forEach.call(s.querySelectorAll('text,.lbf'),function(e){
            if(e.classList.contains('tk')||e.classList.contains('axl')||getComputedStyle(e).visibility==='hidden')return;
            var bb;if(e.classList.contains('lbf')){var g=document.createRange();g.selectNodeContents(e);bb=g.getBoundingClientRect()}else bb=e.getBoundingClientRect();
            if(bb.width&&(bb.right>sb.right+2||bb.left<sb.left-2)){var m='quadro '+nome+': rótulo sai do gráfico'+onde+': '+(e.textContent||'').trim().slice(0,30)+' ('+(bb.right>sb.right+2?'direita ':'esquerda ')+Math.ceil(Math.max(bb.right-sb.right,sb.left-bb.left)/qr.width*1000)+')';if(r.indexOf(m)<0)r.push(m)}})}
          encostos(s,onde)}
        // Rótulo encostado em linha, curva ou ponto: testa uma grade de pontos dentro da caixa do rótulo (encolhida 15% de cada
        // lado) contra o traço de cada forma do desenho. A grade de fundo não conta; os números dos eixos ficam por cima das curvas, com contorno.
        function encostos(s,onde){var m0=s.getScreenCTM();if(!m0)return;var inv=m0.inverse(),pt=s.createSVGPoint();
          var formas=[].slice.call(s.querySelectorAll('path,line,polyline,polygon,circle,ellipse,rect')).filter(function(f){
            return !f.closest('defs,clipPath,marker,mask,foreignObject')&&!f.classList.contains('g')&&getComputedStyle(f).visibility!=='hidden'&&getComputedStyle(f).display!=='none'});
          [].forEach.call(s.querySelectorAll('text,.lbf'),function(e){
            if(getComputedStyle(e).visibility==='hidden')return;
            var b;if(e.classList.contains('lbf')){var g=document.createRange();g.selectNodeContents(e);b=g.getBoundingClientRect()}else b=e.getBoundingClientRect();
            if(!b.width||!b.height)return;
            if(e.classList.contains('tk')||e.classList.contains('axl'))return;var eixo=false,dx=b.width*.15,dy=b.height*.15,achou=false;
            for(var u=0;u<5&&!achou;u++)for(var w=0;w<3&&!achou;w++){
              pt.x=b.left+dx+(b.width-2*dx)*u/4;pt.y=b.top+dy+(b.height-2*dy)*w/2;var p=pt.matrixTransform(inv);
              achou=formas.some(function(f){if(eixo&&(f.classList.contains('ax')||f.classList.contains('seta')))return false;
                try{return f.isPointInStroke(p)||(f.tagName==='circle'&&+f.getAttribute('r')<15&&f.isPointInFill(p))}catch(x){return false}})}
            if(achou){var m='quadro '+nome+': rótulo encosta em linha ou ponto'+onde+': '+(e.textContent||'').trim().slice(0,30);if(r.indexOf(m)<0)r.push(m)}})}
        [].forEach.call(inn.querySelectorAll('svg.graf,svg.circ,svg.flechas'),function(s){rotulos(s,'')});
        // A dica de atalhos fica sempre à vista: não pode cobrir o conteúdo do quadro.
        if(animacoes.some(function(a){return a.q===q})){i=k;marcarEscolhido();var da=atalhos.getBoundingClientRect();
          [].forEach.call(inn.querySelectorAll('h2,h3,p,li,table,.controle,svg.graf text'),function(c){var b;if(/^(H2|H3|P|LI)$/.test(c.tagName)){var g=document.createRange();g.selectNodeContents(c);b=g.getBoundingClientRect()}else b=c.getBoundingClientRect();
            // Na fonte dos títulos, a caixa do texto sobe bem acima das letras.
            var topo=c.tagName==='H2'?b.top+.3*b.height:b.top;
            if(b.left<da.right&&b.right>da.left&&topo<da.bottom&&b.bottom>da.top)r.push('quadro '+nome+': dica de atalhos cobre <'+c.tagName+'>')})}
        animacoes.forEach(function(a){if(a.q===q)medirValores(a)});
        // Animação: repete a conferência dos rótulos ao longo de cada controle, em nove posições e nas paradas.
        animacoes.forEach(function(a){if(a.q!==q)return;a.d.controles.forEach(function(c){
          var vs=c.paradas.map(function(s){return s[1]}).concat([c.inicio,c.geral]);for(var u=0;u<=8;u++)vs.push(c.min+Math.round((c.max-c.min)*u/8/c.grade)*c.grade);
          vs.forEach(function(v){a.d.controles.forEach(function(o){a.v[o.nome]=o.geral});a.v[c.nome]=v;desenhar(a);if(a.svg.getScreenCTM)rotulos(a.svg,' com '+c.nome+'='+forma(c,v,a.d.casas))});
          a.v[c.nome]=c.geral;desenhar(a)})});
        [].forEach.call(inn.querySelectorAll('math'),function(m){var pr=m.nextSibling;if(!m.querySelector('msqrt,mroot')||!pr||m.closest('.lbf'))return;
          var fim=-1e9;[].forEach.call(m.querySelectorAll('mi,mn,mo,mtext'),function(e){fim=Math.max(fim,e.getBoundingClientRect().right)});
          var g=document.createRange();g.selectNode(pr);var nb=g.getBoundingClientRect();
          if(nb.width&&Math.abs(nb.top-m.getBoundingClientRect().top)<qr.width*.03&&nb.left<fim-1)r.push('quadro '+nome+': fórmula com radical encosta no que vem depois')});
        [].forEach.call(inn.querySelectorAll('.col>*,.col3>*,.col4>*'),function(c){if(c.scrollWidth>c.clientWidth+1&&!c.querySelector('svg,table'))r.push('quadro '+nome+': conteúdo passa da coluna')});
        // Conta fora do <conta> (19/11/2026, professor, no T26: "não deveria ficar no conta?"): num quadro de aula, a linha que é
        // só uma fórmula com dois sinais de relação ou mais (uma cadeia), a que começa por um sinal (continua a de cima) e duas
        // ou mais linhas seguidas de fórmula com sinal são conta, e conta de exemplo vai no <conta>. Definição solta (f(x) = x²)
        // não conta, salvo no bloco que já tem conta. Retomada, definição e teorema enunciam, não fazem conta (T15, 19/11/2026:
        // mudança de base e as hiperbólicas). Fora também: Sua vez, gabarito, Resumo, "Onde está o erro?".
        if(!lista&&!q.matches('.suavez,.gabarito,.divisor')){var h2c=q.querySelector(':scope>.in>h2');
          if(!(h2c&&/^(Resumo|Onde está o erro\?)$/.test(h2c.textContent.trim()))&&![].some.call(inn.querySelectorAll('h3,.tit'),function(t){return /Onde está o erro/.test(t.textContent)})){
            var REL=['=','≈','<','>','≤','≥','≠'],soFormula=function(c){if(c.tagName!=='P'||c.closest('table,svg,.lbf,li'))return null;var ms=c.querySelectorAll('math');if(ms.length!==1)return null;
              var t=c.textContent.replace(ms[0].textContent,'').replace(/[\s.,;:]/g,'');if(t)return null;
              var rs=[].filter.call(ms[0].querySelectorAll('mo'),function(o){return REL.indexOf(o.textContent.trim())>=0&&!o.closest('mfrac,msub,msup,msubsup,munder,mover,munderover')});
              if(!rs.length)return null;var pri=[].find.call(ms[0].querySelectorAll('mi,mn,mo,mtext'),function(e){return e.textContent.trim()});
              return {n:rs.length,comeca:pri===rs[0]}};
            // No bloco que já tem conta ou casas (<conta>, <partes>), toda linha de fórmula com sinal é passo da conta.
            var fora=false;[].forEach.call(inn.querySelectorAll('.bloco,.in'),function(b){if(b.matches('.bloco.re,.bloco.de,.bloco.te,.bloco.con'))return;var seguidas=0,temConta=!!b.querySelector(':scope>table.passos-conta,:scope>table.casas');
              [].forEach.call(b.children,function(c){var f=soFormula(c);
              if(!f){seguidas=0;return}seguidas++;if(f.n>=2||f.comeca||seguidas>=2||temConta)fora=true})});
            if(fora)r.push('quadro '+nome+': conta fora do <conta>')}}
        // Iguais desalinhados (19/11/2026, professor: "eu não aguento mais isso, iguais desalinhados"; desde 20/11/2026, só nas linhas
        // encadeadas do <conta>, tr.cad: "Alinhamos apenas em encadeamentos necessários por igualdades"): numa conta em passos
        // (<conta>) e em linhas seguidas de exemplo que começam por fórmula com "=", o primeiro "=" de cada linha cai na mesma
        // vertical. Tolerância de 0,6% da largura.
        var primeiroIgual=function(el){var m=el.querySelector('math');if(!m)return null;var o=[].find.call(m.querySelectorAll('mo'),function(x){var t=x.textContent.trim();return ['=','≈','<','>','≤','≥','≠'].indexOf(t)>=0});return o?o.getBoundingClientRect().left:null};
        var grupos=[];[].forEach.call(inn.querySelectorAll('table.passos-conta'),function(t){grupos.push([].map.call(t.querySelectorAll('tr.cad'),function(tr){var l=tr.querySelector('td.l'),d=tr.querySelector('td.d');var xl=l?primeiroIgual(l):null;return xl!==null?xl:(d?primeiroIgual(d):null)}))});
        [].forEach.call(inn.querySelectorAll('.bloco.ex,.bloco.ga'),function(b){var g=[];[].forEach.call(b.children,function(c){var ok=c.tagName==='P'&&c.firstChild&&(c.firstChild.nodeName.toLowerCase()==='math'||(c.firstChild.nodeType===3&&!c.firstChild.textContent.trim()&&c.firstElementChild&&c.firstElementChild.tagName.toLowerCase()==='math'&&c.firstElementChild===c.querySelector('*')));
          var x=ok?primeiroIgual(c):null;if(x!==null)g.push(x);else{if(g.length>1)grupos.push(g);g=[]}});if(g.length>1)grupos.push(g)});
        grupos.forEach(function(g){var xs=g.filter(function(x){return x!==null});if(xs.length<2)return;if(Math.max.apply(null,xs)-Math.min.apply(null,xs)>qr.width*0.006){var t='quadro '+nome+': iguais desalinhados';if(r.indexOf(t)<0)r.push(t)}});
        // Colunas que se sobrepõem ou quase encostam (19/11/2026, T26: a tabela das casas invadia a conta ao lado, e a conferência
        // de cima pula tabela e figura). Mede a tinta de cada coluna (texto, fórmula, figura) e cobra uma folga de 2% da largura.
        var tinta=function(el){var bs=[];[].forEach.call(el.querySelectorAll('math,svg,img,canvas'),function(e){if(e.closest('svg')!==e&&e.closest('svg'))return;
            // Gráfico: a caixa do desenho (getBBox), não a do SVG com as margens.
            if(e.tagName.toLowerCase()==='svg'&&e.getBBox&&e.getScreenCTM()){try{var bb=e.getBBox(),M=e.getScreenCTM(),p1=new DOMPoint(bb.x,bb.y).matrixTransform(M),p2=new DOMPoint(bb.x+bb.width,bb.y+bb.height).matrixTransform(M);
              var R=e.getBoundingClientRect(),L=Math.max(R.left,Math.min(p1.x,p2.x)),Rt=Math.min(R.right,Math.max(p1.x,p2.x)),T=Math.max(R.top,Math.min(p1.y,p2.y)),B=Math.min(R.bottom,Math.max(p1.y,p2.y));
              // O que passa da janela do gráfico é cortado (clip): só conta o que fica dentro do SVG.
              bs.push({left:L,right:Rt,top:T,bottom:B,width:Rt-L,height:B-T});return}catch(err){}}
            bs.push(e.getBoundingClientRect())});
          var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);while(w.nextNode()){var t=w.currentNode;if(!t.textContent.trim()||t.parentElement.closest('math,svg'))continue;
            var g=document.createRange();g.selectNodeContents(t);[].forEach.call(g.getClientRects(),function(b){bs.push(b)})}
          return bs.filter(function(b){return b.width>0&&b.height>0})};
        [].forEach.call(inn.querySelectorAll('.col,.col3,.col4'),function(col){var fs=[].slice.call(col.children).map(function(c){return {c:c,b:tinta(c)}}).filter(function(f){return f.b.length});
          // A coluna da direita que começa por "=" (ou outro sinal) é a continuação da conta da esquerda, alinhada de propósito
          // com o espaço normal antes do sinal: não são duas colunas de conteúdo (20/11/2026, listas do T11 e o C11).
          var abreComSinal=function(el){var m=el.querySelector('math');if(!m)return false;var t=[].find.call(m.querySelectorAll('mi,mn,mo,mtext'),function(x){return x.textContent.trim()});
            return !!t&&t.tagName.toLowerCase()==='mo'&&['=','≈','<','>','≤','≥','≠'].indexOf(t.textContent.trim())>=0&&!el.textContent.replace(m.textContent,'').trim()&&el.firstElementChild===m};
          for(var i=0;i<fs.length;i++)for(var j=0;j<fs.length;j++){if(i===j)continue;var A=fs[i],B=fs[j],ra=A.c.getBoundingClientRect(),rb=B.c.getBoundingClientRect();if(ra.left>=rb.left)continue;if(abreComSinal(B.c))continue;
            var dir=-1e9,esq=1e9;A.b.forEach(function(a){B.b.forEach(function(b){if(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>0){dir=Math.max(dir,a.right);esq=Math.min(esq,b.left)}})});
            if(dir>-1e9&&esq-dir<qr.width*0.02){var t='quadro '+nome+': '+(esq<dir?'colunas se sobrepõem':'colunas quase encostam')+' ('+(Math.round((esq-dir)/qr.width*1000)/10)+' cqw)';if(r.indexOf(t)<0)r.push(t)}}})
        if(q.querySelector('merror'))r.push('quadro '+nome+': erro em fórmula');
        // Toda figura leva descrição para leitor de tela (aria-label), a automática do <grafico> ou uma escrita à mão.
        [].forEach.call(q.querySelectorAll('svg:not([aria-hidden]):not(.marcas)'),function(g){var l=g.getAttribute('aria-label');
          if(!g.closest('[aria-label]')||l==='')r.push('quadro '+nome+': figura sem descrição (aria-label)')});
      });
      if(lista&&document.querySelector('main merror'))r.push('página da lista: erro em fórmula');
      // O mesmo cuidado com o número de eixo tirado, nos gráficos fora dos quadros (enunciados das listas e das questões dos módulos:
      // o B19, questão 9, 30/11/2026): vale o texto da questão inteira, com o gabarito e a resolução (lá estava o c = −2 lido no eixo).
      [].forEach.call(document.querySelectorAll('svg.graf[data-escondidos]'),function(s){if(s.closest('.quadro'))return;
        var cx=s.closest('.questao')||s.closest('.enun,article,section')||s.parentElement,cl=cx.cloneNode(true);[].forEach.call(cl.querySelectorAll('.tk'),function(e){e.remove()});
        var txt=cl.textContent.replace(/\u2212/g,'-').replace(/\s+/g,' ').replace(/- /g,'-'),qh=cx.querySelector('h2,h3'),nm=qh?qh.textContent.trim().slice(0,30):'enunciado';
        var nosrot=[].map.call(s.querySelectorAll('text:not(.tk),.lbf'),function(e){return e.textContent}).join(' ').replace(/\u2212/g,'-').replace(/\s+/g,' ').replace(/- /g,'-');
        s.dataset.escondidos.split(' ').forEach(function(n){var m=n.replace(/\u2212/g,'-').replace(/\s+/g,'');
          var re=new RegExp('(^|[^0-9A-Za-z,)])'+m.replace(/[-.]/g,'\\$&')+'(?![0-9A-Za-z])');
          if(re.test(txt)&&!re.test(nosrot)){var t=nm+': número do eixo tirado (cruza com o do outro eixo) e citado: '+n;if(r.indexOf(t)<0)r.push(t)}})});
      // Fontes em recursos/fontes/ (09/11/2026): se uma não carrega, o navegador troca a letra sem avisar.
      var falhas=[],carregadas={};document.fonts.forEach(function(f){var n=f.family.replace(/"/g,'');
        if(f.status==='error')falhas.push(n+' '+f.weight+(f.style!=='normal'?' '+f.style:''));if(f.status==='loaded')carregadas[n]=1});
      if(falhas.length)r.push('fonte que não carregou: '+falhas.join(', '));
      ['Luciole','Luciole Math'].forEach(function(n){if(!carregadas[n])r.push('fonte não carregada: '+n)});
      if(lista){document.body.classList.remove('visor-aberto');var lw=document.documentElement.scrollWidth,vw=window.innerWidth;
        if(lw>vw+1)r.push('página da lista: rolagem lateral, '+lw+' px em janela de '+vw+' px');document.body.classList.add('visor-aberto')}
      var pre=document.createElement('pre');pre.id='relatorio';pre.textContent='RELATORIO\n'+(r.length?r.join('\n'):'nenhum problema')+(dicas.length?'\n'+dicas.join('\n'):'')+'\nFIM';
      document.body.appendChild(pre);
    });
  }
})();
// ── tema/js/09-curso.js: Curso guardado: os links de tópico dos módulos levam à aula do curso escolhido.
// Curso guardado (10/11/2026, pedido do professor): a aula ou a lista aberta guarda o curso (EE ou EQ) no navegador; nos módulos de
// base e complementares, os links de tópico (data-ee, data-eq) passam a levar à aula desse curso. Sem curso guardado, ou sem a aula
// do curso no site, fica o destino do href: o índice das aulas, no tópico.
(function(){
  var m=location.pathname.match(/\/(?:aulas|listas)\/T\d\d[a-z]?-([A-Z]{2,3})\.html$/);
  if(m&&Memoria.cursos.indexOf(m[1])>=0)Memoria.gravar(Memoria.chave('curso'),m[1]);
  var c=Memoria.ler(Memoria.chave('curso'));
  if(Memoria.cursos.indexOf(c)<0)return;
  function ligar(){[].forEach.call(document.querySelectorAll(Memoria.cursos.map(function(k){return 'a[data-'+k.toLowerCase()+']'}).join(',')),function(a){
    var d=a.getAttribute('data-'+c.toLowerCase());if(d)a.setAttribute('href',d)})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ligar);else ligar();
})();
