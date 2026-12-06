const OutrosProdutos = (function () {
    const outrosProdutos = {};

    const obterItensOutrosProdutos = function () {
        LoteriasCaixa.obterParametro().then(function () {
            jQuery.ajax({
                url: LoteriasCaixa.parametroUrlApi + "/api/outros-produtos",
                method: "GET"
            }).done(function (data) {
                dadosOutrosProdutos = data;
                montarOutrosProdutos(dadosOutrosProdutos);
            }).fail(function (error) {
                console.log("Erro ao obter dados dos outros produtos");
            });
        });
    };

    const montarOutrosProdutos = function (dadosOutrosProdutos) {

        jQuery.each(dadosOutrosProdutos, function (index, item) {
            let liOutrosProdutos = jQuery('<li>').appendTo("#listaOutrosProdutos");
                        
            let div = jQuery('<div>', {
                class: 'dest-item'
            }).appendTo(liOutrosProdutos);

            let divTexto = jQuery('<div>', {
                class: 'dest-RichTxt'
            }).appendTo(div);

            jQuery('<h3>', {
                class: 'zeta',
                dir: 'ltr',
                text: item.titulo
            }).appendTo(divTexto);

            jQuery('<p>', {
                dir: 'ltr',
                text: item.descricaoResumida
            }).appendTo(divTexto);

            if (item.link && item.textoDoLink) {
                let divLink = jQuery('<div>', {
                    class: 'dest-link'
                }).appendTo(div);

                jQuery('<a>', {
                    href: item.link,
                    target: "_blank",
                    text: item.textoDoLink,
                    title: item.titulo
                }).appendTo(divLink);
            }
        });
    };

    outrosProdutos.iniciar = function () {
        obterItensOutrosProdutos();
    };

    return outrosProdutos;
})();

_spBodyOnLoadFunctionNames.push("OutrosProdutos.iniciar");