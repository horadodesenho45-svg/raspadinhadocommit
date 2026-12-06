NavegacaoFixa = (function () {
    'use strict'
    const navegacaoFixa = {};
    let idItemSelecionado;

    navegacaoFixa.configurar = function () {
        jQuery("#dynamicNav li.item-navegacao-dinamico").remove();

        if (jQuery('.nav-anchor').length) {
            jQuery('.nav-anchor').each(function (i) {
                if (jQuery(this).text().length) {
                    const divPai = jQuery(this).parents('div[class^="component-control"]').first();
                    const idLi = "link-" + i;
                    const texto = jQuery(this).text().trim().replace(/[\u200B-\u200D\uFEFF]/g, "");
                    const textoConvertido = jQuery(this).text().trim().toLowerCase().replace(/[_\s]/g, '').replace(/â|ã|á|à/gi, "a").replace(/ê|é/g, "e").replace(/í/g, "i").replace(/ô|ó/g, "o").replace(/ú/g, "u").replace(/ç/g, "c").replace(/[\u200B-\u200D\uFEFF]/g, "");
                    const idWp = 'wp_' + textoConvertido;
                    divPai.attr('id', idWp);

                    jQuery('#dynamicNav').append('<li id="' + idLi + '" class="item-navegacao-dinamico"><a href="javascript:NavegacaoFixa.posicionarConteudo(\'' + idWp + '\');" class="link-dinamico-menu-ancora ' + idWp + '" title="Link para a se&ccedil;&atilde;o ' + texto + '" data-posicao="" data-item="' + i + '" data-secao="' + idWp + '">' + texto + '</a></li>');
                }
            });

            jQuery("#s4-workspace").scroll(function () {
                fixarBarra();
                definirItemAtivo();
            });

            setTimeout(function () {
                if (jQuery('a.link-dinamico-menu-ancora').length) {
                    jQuery('a.link-dinamico-menu-ancora').each(function (i) {
                        const idSecao = jQuery(this).data('secao');
                        const divPai = jQuery('#' + idSecao);
                        const distanciaIndex = divPai.offset().top;

                        jQuery(this).data('posicao', distanciaIndex);
                        jQuery(this).attr('data-posicao', distanciaIndex);
                    });
                }
            }, 500);
        }
        else {
            jQuery("div.wp-nav-spy").hide();
        }

        /* Se tiver ancora na URL */
        if (window.location.hash.length) {
            const ancora = window.location.hash.replace('#', '');

            if (ancora.indexOf('session_state') === -1) {
                setTimeout(function () {
                    navegacaoFixa.posicionarConteudo(ancora);
                    history.replaceState('', '', location.pathname + location.search);
                }, 750);
            }
        }

        jQuery(window).on('hashchange', function (e) {
            const ancora = window.location.hash.replace('#', '');
            jQuery("#" + ancora + ' > a').first().click();
            history.replaceState('', '', location.pathname + location.search);
        });
    };

    const definirItemAtivo = function () {
        const alturaCabecalho = jQuery(".wp-nav-spy").offset().top - jQuery('.wp-nav-spy').outerHeight();

        if (jQuery(document).scrollTop() <= alturaCabecalho) {
            jQuery('.wp-nav-spy ul li').removeClass('active');
            jQuery('.wp-nav-spy ul li:first').addClass('active');
        }
        else {
            jQuery('.nav-anchor').each(function (i) {
                if (jQuery(this).text().length) {
                    const distanciaIndex = jQuery(this).offset().top - 50;
                    const alturaNav = jQuery('.wp-nav-spy').outerHeight();
                    let distanciaFim = distanciaIndex - alturaNav;

                    if (alturaNav > 90) {
                        distanciaFim -= 25;
                    }

                    if (distanciaFim <= jQuery(document).scrollTop()) {
                        jQuery('.wp-nav-spy ul li').removeClass('active');
                        jQuery('#link-' + i).addClass('active');
                    }
                }
            });
        }
    };

    const fixarBarra = function () {
        const sectionPos = jQuery('.wp-nav-spy').offset().top;
        const alturaBanner = jQuery('div.wp-topo').outerHeight();

        const scrollPos = jQuery("#s4-workspace").scrollTop();

        if (sectionPos <= scrollPos && scrollPos > alturaBanner) {
            jQuery(".wp-nav-spy").addClass('wp-nav-spy-fixed');
        }
        else if (jQuery('.wp-nav-spy').hasClass("wp-nav-spy-fixed") && scrollPos < alturaBanner) {
            jQuery(".wp-nav-spy").removeClass('wp-nav-spy-fixed');
        }
    };

    navegacaoFixa.exibirTopo = function () {
        jQuery("#s4-workspace").animate({ scrollTop: 0 }, 500);
        jQuery('.wp-nav-spy ul li').removeClass('active');
        jQuery("#linkVisaoGeral").addClass('active');
    }

    navegacaoFixa.posicionarConteudo = function (classe) {
        const alturaNav = jQuery('.wp-nav-spy').outerHeight();
        const elemento = jQuery('a.link-dinamico-menu-ancora.' + classe).first();
        const distanciaIndex = elemento.attr("data-posicao");
        let scroll = parseFloat(distanciaIndex);
        const width = jQuery(window).width();

        jQuery('.wp-nav-spy ul li').removeClass('active');
        idItemSelecionado = elemento.parent().attr('id');

        setTimeout(function () {
            jQuery('.wp-nav-spy ul li').removeClass('active');
            jQuery('#' + idItemSelecionado).addClass('active');
        }, 500);

        if (width >= 1000 && distanciaIndex < 1000) {
            scroll = scroll - (parseFloat(alturaNav) / 2) - 75;
        }
        else if (width >= 1000) {
            scroll -= (parseFloat(alturaNav) * 2);
        }

        jQuery("#s4-workspace").animate({ scrollTop: scroll }, 500);
    }

    return navegacaoFixa;
})();

_spBodyOnLoadFunctionNames.push("NavegacaoFixa.configurar");