
/* =========================================
   ENTRE NÓS - SCRIPT PRINCIPAL
========================================= */


/* =========================================
   1. CONFIGURAÇÃO DO SUPABASE
========================================= */

// Entre no seu projeto Supabase.
// Vá em Project Settings > API.
// Copie a Project URL e a chave publishable (ou anon).

const SUPABASE_URL = "https://udkcibcryrumdmgxvyyd.supabase.co/rest/v1/";

const SUPABASE_KEY = "sb_publishable_zKsxrjuSYz7nr9URXmcz_w_dcLRoGSP";

let supabaseClient = null;

const supabaseConfigurado =
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("COLOQUE_") &&
    SUPABASE_KEY &&
    !SUPABASE_KEY.includes("COLOQUE_");

if (supabaseConfigurado && window.supabase) {

    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

}


/* =========================================
   2. CONTEÚDO DOS SENTIMENTOS
========================================= */

const conteudosSentimentos = {

    ansiedade: {
        titulo: "Você não precisa carregar tudo sozinho.",
        mensagem: "Existem momentos em que nossos pensamentos parecem não parar. Deus nos convida a apresentar nossas preocupações a Ele, um dia de cada vez.",
        versiculo: "Filipenses 4:6-7",
        reflexao: "O que tem ocupado seus pensamentos ultimamente? Existe algo que você gostaria de entregar a Deus em oração?"
    },

    alegria: {
        titulo: "Celebre a alegria que vem de Deus!",
        mensagem: "A alegria também é uma oportunidade de reconhecer o cuidado de Deus em nossa história. Valorize os momentos e as pequenas bênçãos.",
        versiculo: "Filipenses 4:4",
        reflexao: "Quais foram os momentos pelos quais você mais agradeceu a Deus nesta semana?"
    },

    medo: {
        titulo: "Você pode encontrar força em Deus.",
        mensagem: "Nem sempre sabemos o que acontecerá amanhã. Mas podemos buscar em Deus direção, coragem e confiança para continuar.",
        versiculo: "Isaías 41:10",
        reflexao: "Qual situação tem despertado medo em você? Converse com Deus sobre isso."
    },

    tristeza: {
        titulo: "Seu sentimento merece acolhimento.",
        mensagem: "Não precisamos esconder nossos sentimentos. Deus conhece nosso coração, e também podemos encontrar apoio em pessoas que nos amam e cuidam de nós.",
        versiculo: "Salmos 34:18",
        reflexao: "Você tem conversado com alguém de confiança sobre aquilo que está sentindo?"
    },

    solidao: {
        titulo: "Você não precisa caminhar sozinho.",
        mensagem: "Deus nos convida a viver em comunhão. Procure pessoas de confiança, permita-se construir amizades e compartilhar sua caminhada.",
        versiculo: "Mateus 28:20",
        reflexao: "Existe alguém com quem você gostaria de conversar ou se aproximar?"
    },

    gratidao: {
        titulo: "Reconheça o cuidado de Deus.",
        mensagem: "A gratidão nos ajuda a perceber que existem motivos para agradecer até nos dias mais comuns.",
        versiculo: "1 Tessalonicenses 5:18",
        reflexao: "Quais são três coisas pelas quais você é grato hoje?"
    },

    cansaco: {
        titulo: "Também existe tempo para descansar.",
        mensagem: "Você não precisa resolver tudo de uma vez. Reconheça seus limites, procure apoio e encontre momentos de descanso.",
        versiculo: "Mateus 11:28",
        reflexao: "O que você precisa reorganizar ou compartilhar com alguém para não carregar tudo sozinho?"
    },

    esperanca: {
        titulo: "Continue caminhando com esperança.",
        mensagem: "Mesmo quando não conseguimos enxergar o caminho inteiro, podemos buscar em Deus esperança e direção para cada novo passo.",
        versiculo: "Romanos 15:13",
        reflexao: "Que área da sua vida você gostaria de colocar diante de Deus hoje?"
    }

};


/* =========================================
   3. FUNCIONAMENTO DOS SENTIMENTOS
========================================= */

const botoesSentimentos =
    document.querySelectorAll(".sentimento");

const resultadoSentimento =
    document.getElementById("resultadoSentimento");


botoesSentimentos.forEach(botao => {

    botao.addEventListener("click", () => {

        const tipo = botao.dataset.tipo;

        const conteudo = conteudosSentimentos[tipo];

        if (!conteudo || !resultadoSentimento) return;


        // Destaca o botão selecionado

        botoesSentimentos.forEach(item => {

            item.classList.remove("ativo");

            item.setAttribute("aria-pressed", "false");

        });

        botao.classList.add("ativo");

        botao.setAttribute("aria-pressed", "true");


        // Atualiza as informações

        document.getElementById("tituloResultado").textContent =
            conteudo.titulo;

        document.getElementById("mensagemResultado").textContent =
            conteudo.mensagem;

        document.getElementById("versiculoResultado").textContent =
            conteudo.versiculo;

        document.getElementById("reflexaoResultado").textContent =
            conteudo.reflexao;


        // Mostra o resultado

        resultadoSentimento.hidden = false;

        resultadoSentimento.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

});


/* =========================================
   4. ELEMENTOS DO FORMULÁRIO DE ORAÇÃO
========================================= */

const formularioOracao =
    document.getElementById("formularioOracao");

const mensagemFormulario =
    document.getElementById("mensagemFormulario");

const btnEnviar =
    document.getElementById("btnEnviar");


/* =========================================
   5. ENVIAR PEDIDOS DE ORAÇÃO
========================================= */

if (formularioOracao) {

    formularioOracao.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        if (!supabaseClient) {

            mensagemFormulario.textContent =
                "O sistema de oração ainda não está configurado.";

            return;

        }

        const nome = document.getElementById("nome").value.trim();

        const pedido = document.getElementById("pedido").value.trim();

        const consentimento =
            document.getElementById("consentimento").checked;


        if (!pedido || !consentimento) {

            mensagemFormulario.textContent =
                "Preencha o pedido e autorize o envio.";

            return;

        }

        if (pedido.length > 2000 || nome.length > 80) {

            mensagemFormulario.textContent =
                "Confira o limite de caracteres.";

            return;

        }


        btnEnviar.disabled = true;

        btnEnviar.textContent = "Enviando...";

        mensagemFormulario.textContent = "";


        try {

            const { error } = await supabaseClient
                .from("pedidos_oracao")
                .insert([
                    {
                        nome: nome || "Anônimo",
                        pedido: pedido,
                        status: "Pendente"
                    }
                ]);


            if (error) throw error;


            mensagemFormulario.textContent =
                "Seu pedido foi enviado. Que Deus cuide de você!";

            formularioOracao.reset();

        }

        catch (erro) {

            console.error("Erro ao enviar pedido:", erro);

            mensagemFormulario.textContent =
                "Não foi possível enviar agora. Tente novamente mais tarde.";

        }

        finally {

            btnEnviar.disabled = false;

            btnEnviar.textContent = "Enviar pedido";

        }

    });

}


/* =========================================
   6. ELEMENTOS DO PAINEL
========================================= */

const formularioLogin =
    document.getElementById("formularioLogin");

const painelPedidos =
    document.getElementById("painelPedidos");

const listaPedidos =
    document.getElementById("listaPedidos");

const mensagemLogin =
    document.getElementById("mensagemLogin");

const btnSair =
    document.getElementById("btnSair");


/* =========================================
   7. LOGIN DA EQUIPE
========================================= */

if (formularioLogin) {

    formularioLogin.addEventListener("submit", async (evento) => {

        evento.preventDefault();

        if (!supabaseClient) {

            mensagemLogin.textContent =
                "Configure o Supabase antes de acessar.";

            return;

        }


        const email =
            document.getElementById("emailAdmin").value.trim();

        const senha =
            document.getElementById("senhaAdmin").value;


        mensagemLogin.textContent = "Verificando acesso...";


        try {

            const { data, error } = await supabaseClient.auth
                .signInWithPassword({
                    email: email,
                    password: senha
                });


            if (error) throw error;


            mensagemLogin.textContent = "Acesso autorizado!";

            formularioLogin.hidden = true;

            painelPedidos.hidden = false;

            await carregarPedidos();

        }

        catch (erro) {

            console.error("Erro no login:", erro);

            mensagemLogin.textContent =
                "E-mail ou senha incorretos.";

        }

    });

}


/* =========================================
   8. CARREGAR PEDIDOS
========================================= */

async function carregarPedidos() {

    if (!supabaseClient) return;

    listaPedidos.innerHTML = "<p>Carregando pedidos...</p>";


    try {

        const { data, error } = await supabaseClient
            .from("pedidos_oracao")
            .select("*")
            .order("created_at", { ascending: false });


        if (error) throw error;


        listaPedidos.innerHTML = "";


        if (!data || data.length === 0) {

            listaPedidos.innerHTML =
                "<p>Nenhum pedido recebido até agora.</p>";

            return;

        }


        data.forEach(pedido => {

            const card = document.createElement("div");

            card.className = "pedido-card";


            const nome = document.createElement("h4");

            nome.textContent = pedido.nome || "Anônimo";


            const texto = document.createElement("p");

            texto.textContent = pedido.pedido;


            const status = document.createElement("p");

            status.textContent = "Status: " + pedido.status;


            const dataPedido = document.createElement("small");

            dataPedido.textContent = pedido.created_at
                ? new Date(pedido.created_at).toLocaleString("pt-BR")
                : "";


            const seletor = document.createElement("select");

            seletor.innerHTML = `
                <option value="Pendente">Pendente</option>
                <option value="Em oração">Em oração</option>
                <option value="Concluído">Concluído</option>
            `;

            seletor.value = pedido.status;


            seletor.addEventListener("change", async () => {

                await atualizarStatus(
                    pedido.id,
                    seletor.value
                );

            });


            card.appendChild(nome);

            card.appendChild(texto);

            card.appendChild(status);

            card.appendChild(dataPedido);

            card.appendChild(document.createElement("br"));

            card.appendChild(seletor);


            listaPedidos.appendChild(card);

        });

    }

    catch (erro) {

        console.error("Erro ao carregar pedidos:", erro);

        listaPedidos.textContent =
            "Não foi possível carregar os pedidos. Verifique as permissões do banco.";

    }

}


/* =========================================
   9. ATUALIZAR STATUS
========================================= */

async function atualizarStatus(id, novoStatus) {

    try {

        const { error } = await supabaseClient
            .from("pedidos_oracao")
            .update({
                status: novoStatus
            })
            .eq("id", id);


        if (error) throw error;


        await carregarPedidos();

    }

    catch (erro) {

        console.error("Erro ao atualizar status:", erro);

        alert("Não foi possível atualizar o status.");

    }

}


/* =========================================
   10. SAIR DO PAINEL
========================================= */

if (btnSair) {

    btnSair.addEventListener("click", async () => {

        if (!supabaseClient) return;

        const { error } = await supabaseClient.auth.signOut();

        if (error) {

            console.error("Erro ao sair:", error);

            return;

        }

        painelPedidos.hidden = true;

        formularioLogin.hidden = false;

        formularioLogin.reset();

        mensagemLogin.textContent = "Você saiu do painel.";

        listaPedidos.innerHTML = "";

    });

}


/* =========================================
   11. VERIFICAR SESSÃO EXISTENTE
========================================= */

async function verificarSessao() {

    if (!supabaseClient) return;

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {

        console.error("Erro ao verificar sessão:", error);

        return;

    }

    if (data.session) {

        formularioLogin.hidden = true;

        painelPedidos.hidden = false;

        await carregarPedidos();

    }

}

if (supabaseClient) {

    verificarSessao();

}


/* =====================================
   INTERAÇÃO - CONHEÇA JESUS
===================================== */

const conteudosJesus = {

    perdao: {
        titulo: "Existe perdão em Jesus.",
        texto: "Deus nos oferece perdão e a oportunidade de uma vida reconciliada com Ele. Em Jesus encontramos graça, não precisamos esconder nossos erros.",
        versiculo: "Efésios 1:7"
    },

    proposito: {
        titulo: "Sua vida tem propósito.",
        texto: "Deus nos criou e nos convida a viver uma vida que reflita seu amor. Em Jesus descobrimos uma nova direção.",
        versiculo: "Efésios 2:10"
    },

    amor: {
        titulo: "O amor de Deus nos alcança.",
        texto: "O amor de Jesus nos ensina a amar, servir e cuidar das pessoas. Ele nos mostrou esse amor através de sua própria vida.",
        versiculo: "João 15:12-13"
    },

    esperanca: {
        titulo: "Existe esperança em Jesus.",
        texto: "A ressurreição de Cristo nos lembra que nossa esperança está fundamentada nele e que Deus nos oferece uma nova vida.",
        versiculo: "1 Pedro 1:3"
    }

};

const botoesTemasJesus =
    document.querySelectorAll(".tema-jesus");

const resultadoTemaJesus =
    document.getElementById("resultadoTemaJesus");

botoesTemasJesus.forEach(botao => {

    botao.addEventListener("click", () => {

        const tema = botao.dataset.tema;

        const conteudo = conteudosJesus[tema];

        if (!conteudo) return;

        botoesTemasJesus.forEach(item => {
            item.classList.remove("ativo");
        });

        botao.classList.add("ativo");

        document.getElementById("tituloTemaJesus").textContent =
            conteudo.titulo;

        document.getElementById("textoTemaJesus").textContent =
            conteudo.texto;

        document.getElementById("versiculoTemaJesus").textContent =
            conteudo.versiculo;

        resultadoTemaJesus.hidden = false;

        resultadoTemaJesus.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

});
