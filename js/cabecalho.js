var Cabecalho = (function () {
    const cabecalho = {};

    const abrirPaginaBusca = function (termo) {
        const url = "https://www.caixa.gov.br/site/Paginas/Pesquisa.aspx?k=" + termo;
        window.open(url, '_blank').focus();
    }

    const ajustarMargensMenu = function () {
        const width = jQuery(window).width();

        if (jQuery(window).width() > 1159) {
            //jQuery("#headerMenuHamburguerMobile .border-conteudo-lista").removeClass("on-click-mobile");
            //jQuery('#sidebarMobile').hide();
            ocultarMenuMobile();
        }

        jQuery('#main-nav-novo').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');
        jQuery('.popover-header').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');

        if ((width >= 1160) && (width < 1440)) {
            jQuery('.margem-lateral-home').css('padding-left', ((width - 1160) * 0.5));
            jQuery('.margem-lateral-home').css('padding-right', ((width - 1160) * 0.5));
        } else if (width >= 1440) {
            jQuery('.margem-lateral-home').css('padding-left', 140);
            jQuery('.margem-lateral-home').css('padding-right', 140);
        } else if (width < 1160) {
            jQuery('.margem-lateral-home').css('padding-left', 37);
            jQuery('.margem-lateral-home').css('padding-right', 37);
        }

        jQuery('#main-nav-novo').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');
        jQuery('.popover-header').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');
        jQuery('#footer.rodape-azul').css('margin-left', '-' + jQuery('#footer').css('padding-left'));
        jQuery('#footer .rodape-azul').css('margin-right', '-' + jQuery('#footer').css('padding-right'));
        jQuery('#footer .hotlinks').css('margin-left', '-' + jQuery('#footer').css('padding-left'));
        jQuery('#footer .hotlinks').css('margin-right', '-' + jQuery('#footer').css('padding-right'));
    }

    const ajustarMenu = function () {
        var emEdicao = document.forms[MSOWebPartPageFormName].MSOLayout_InDesignMode.value;
        if (emEdicao === '1') {
            jQuery("#main-nav-novo").addClass("edicao");
            jQuery("#s4-workspace").prepend(jQuery("#main-nav-novo"));
        }

        jQuery(".header-hover").hover(function (e) {
            var headerLista = jQuery('#headerLista').children();
            var lastPopoverFixed = false;

            headerLista.children().each(function (index) {
                var classPopover = jQuery(headerLista.get(index)).attr('class');
                if (typeof classPopover === 'string') {
                    if (classPopover.includes('hover-popover')) {
                        jQuery(headerLista.get(index)).removeClass("hover-popover");
                        jQuery(headerLista.get(index)).find("button").attr('aria-expanded', false);
                        lastPopoverFixed = headerLista.get(index);
                    }
                }
            });

            cabecalho.lastPopoverFixed = lastPopoverFixed;

            if (jQuery(jQuery(jQuery(e.currentTarget).children()).get(1)).length > 0) {
                var leftPosition = jQuery(jQuery(jQuery(jQuery(e.currentTarget).children()).get(0)).find('i')).position().left;
                const id = jQuery(e.currentTarget).attr('id');

                if (jQuery(e.currentTarget).attr('id').includes('headerMenuHamburguer')) {
                    leftPosition = leftPosition - 9;
                } else {
                    leftPosition = leftPosition - 5;
                }

                document.getElementById(id).style.setProperty('--leftBeforePopover', leftPosition.toString() + 'px');
                jQuery("#" + id).find("button").attr('aria-expanded', true);
            }
        }, function (e) {
            const id = jQuery(e.currentTarget).attr('id');

            if (typeof cabecalho.lastPopoverFixed === 'object') {
                jQuery(cabecalho.lastPopoverFixed).addClass("hover-popover");
            }

            if (jQuery("#" + id).find("div.popover-header").css("visibility") !== "visible") {
                jQuery("#" + id).find("button").attr('aria-expanded', false);
            }
        });

        jQuery(".header-hover").click(function (e) {
            var openPopover = (!(jQuery(e.currentTarget).attr("class").includes("hover-popover")));
            var headerLista = jQuery('#headerLista').children();

            headerLista.children().each(function (index) {
                var classPopover = jQuery(headerLista.get(index)).attr('class');
                const botao = jQuery(headerLista.get(index)).find("button").first();

                if (typeof classPopover === 'string') {
                    if (classPopover.includes('hover-popover')) {
                        jQuery(headerLista.get(index)).removeClass("hover-popover");
                    }
                }

                if (jQuery(headerLista.get(index)).find("div.popover-header").css("visibility") !== "visible" && botao.attr('aria-expanded') === "true") {
                    botao.attr('aria-expanded', false);
                }
            });

            if (openPopover) {
                const botao = jQuery(e.currentTarget).find("button").first();

                jQuery(e.currentTarget).addClass("hover-popover");

                if (botao.attr('aria-expanded') === "false") {
                    botao.attr('aria-expanded', true);
                }
            }
        });

        jQuery("#abrirMenuHamburguer").click(function (e) {
            e.preventDefault();
            e.stopPropagation();

            if (jQuery("#headerMenuHamburguerMobile .border-conteudo-lista").attr("class").includes("on-click-mobile")) {
                ocultarMenuMobile();
            }
            else {
                jQuery("#headerMenuHamburguerMobile .border-conteudo-lista").addClass("on-click-mobile");
                jQuery(this).attr('aria-expanded', true);
                jQuery(this).attr('aria-label', 'Clique para ocultar o menu');
                jQuery('#sidebarMobile').show();
                jQuery('#sidebarMobile').focus();
            }
        });

        jQuery(".abrir-sidebar").click(function (e) {
            jQuery('#sidebarMobileLista').hide();
            const divSidebar = jQuery('#' + jQuery(jQuery(e).get(0).currentTarget).attr('id-sidebar'));
            divSidebar.show();
            divSidebar.find("button.btn-fechar-sidebar").focus();
        });

        jQuery(".fechar-sidebar").click(function (e) {
            jQuery('.conteudo-link-sidebar').hide();
            jQuery('#sidebarMobileLista').show();
            const idDivPai = jQuery(this).parents("div").attr("id");
            const botao = jQuery("li[id-sidebar=" + idDivPai + "]").find(".btn-abrir-sidebar").first();

            botao.focus();
            botao.attr('aria-expanded', false);
        });

        //jQuery(".abrir-sidebar").click(function (e) {
        //    jQuery('#sidebarMobileLista').hide();
        //    jQuery('#' + jQuery(jQuery(e).get(0).currentTarget).attr('id-sidebar')).show();
        //});

        //jQuery(".fechar-sidebar").click(function (e) {
        //    jQuery('.conteudo-link-sidebar').hide();
        //    jQuery('#sidebarMobileLista').show();
        //});

        jQuery("#pesquisaHeader").on('keypress', function (e) {
            if (e.which === 13) {
                abrirPaginaBusca(jQuery("#pesquisaHeader").val());
                e.preventDefault();
                e.stopPropagation();
            }
        });

        jQuery("#buttonPesquisaHeader").click(function (e) {
            abrirPaginaBusca(jQuery("#pesquisaHeader").val());
            e.preventDefault();
            e.stopPropagation();
        });

        jQuery("#pesquisaHeaderMobile").on('keypress', function (e) {
            if (e.which === 13) {
                abrirPaginaBusca(jQuery("#pesquisaHeaderMobile").val());
                e.preventDefault();
                e.stopPropagation();
            }
        });

        jQuery("#buttonPesquisaHeaderMobile").click(function () {
            abrirPaginaBusca(jQuery("#pesquisaHeaderMobile").val());
            e.preventDefault();
            e.stopPropagation();
        });

        jQuery('#main-nav-novo').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');
        jQuery('.popover-header').css('width', ((jQuery(window).width()) - ((Number(jQuery('#main-nav-novo').css('padding-left').replace('px', ''))) + (Number(jQuery('#main-nav-novo').css('padding-right').replace('px', ''))))).toString() + 'px');
        jQuery('#footer.rodape-azul').css('margin-left', '-' + jQuery('#footer').css('padding-left'));
        jQuery('#footer .rodape-azul').css('margin-right', '-' + jQuery('#footer').css('padding-right'));
        jQuery('#footer .hotlinks').css('margin-left', '-' + jQuery('#footer').css('padding-left'));
        jQuery('#footer .hotlinks').css('margin-right', '-' + jQuery('#footer').css('padding-right'));

        jQuery(window).resize(function () {
            ajustarMargensMenu();
        });

        jQuery(document).click(function (event) {
            if (jQuery(event.target).parents().index(jQuery('.hover-popover')) == -1) {
                var headerLista = jQuery('#headerLista').children();
                headerLista.children().each(function (index) {
                    var classPopover = jQuery(headerLista.get(index)).attr('class');
                    if (typeof classPopover === 'string') {
                        if (classPopover.includes('hover-popover')) {
                            jQuery(headerLista.get(index)).removeClass("hover-popover");
                            jQuery(headerLista.get(index)).find("button").attr('aria-expanded', false);
                        }
                    }
                });
            }

            if (jQuery(event.target).attr('id') == 'main-nav' || ((jQuery(event.target).parents().index(jQuery('.header-menu-hamburguer-mobile')) == -1) && (jQuery(event.target).parents().index(jQuery('.sidebar-mobile')) == -1))) {
                ocultarMenuMobile();
            }
        });
    }

    const montarLinkAcessoAContaDesktop = function (item) {
        let htmlLinkAcessoAConta = '<a id="AcessoAContaDesktop" name="AcessoAContaDesktop" role="button" class="btn non-fluid conta-desktop" href="' + item.link + '" title="' + item.descricaoLink + '">';
        htmlLinkAcessoAConta += '<i class="' + item.iconeFonteAwesome + '" aria-hidden="true"></i>' + item.titulo + '</a>';

        jQuery('#divInternetBankingDesktop').append(htmlLinkAcessoAConta);
    }

    const montarLinkAcessoAContaMobile = function (item) {
        let htmlLinkAcessoAConta = '<a id="AcessoAContaMobile" name="AcessoAContaMobile" role="button" class="btn non-fluid conta-mbile" href="' + item.link + '" title="' + item.descricaoLink + '">';
        htmlLinkAcessoAConta += '<i class="' + item.iconeFonteAwesome + '" aria-hidden="true"></i>' + item.titulo + '</a>';

        jQuery('#divInternetBankingMobile').append(htmlLinkAcessoAConta);
    }

    const montarLinkHome = function (idLista, item) {
        let htmlLinkHome = '<a href="' + item.link + '" title="' + item.descricaoLink + '">'
            + '<img src="' + item.urlImagem + '" alt="' + item.textoAltImagem + '">'
            + '</a>';

        /*const destino = (idLista === 'headerListaMobile') ? '#headerLogo' : ('#' + idLista);*/
        jQuery('#headerLogo').empty().prepend(htmlLinkHome);
    }

    const montarLinkPrincipalDesktop = function (idLista, item, posicao) {
        let htmlLinkPrincipal = '';
        const titulo = item.dadosLink.titulo;
        //const menuHamburger = titulo.toLowerCase().indexOf('hamburguer') !== -1 || titulo.toLowerCase().indexOf('hamburger') !== -1;
        const menuHamburger = titulo.toLowerCase().indexOf('hamburg') !== -1;

        if (menuHamburger) {
            htmlLinkPrincipal = '<li id="headerMenuHamburguer" class="header-menu-hamburguer header-hover">';
        }
        else {
            htmlLinkPrincipal = '<li id="headerMenu' + posicao + '" class="header-hover">';
        }

        htmlLinkPrincipal += '<div class="border-conteudo-lista"><div class="conteudo-header-lista">';

        if (item.dadosLink.iconeFonteAwesome) {
            htmlLinkPrincipal += '<button id="tituloHeaderMenu' + posicao + '" aria-label="' + item.dadosLink.descricaoLink + '" aria-expanded="false" type="button"><i class="' + item.dadosLink.iconeFonteAwesome + '" aria-hidden="true"></i>';
        }
        else {
            htmlLinkPrincipal += '<button id="tituloHeaderMenu' + posicao + '" aria-label="' + item.dadosLink.descricaoLink + '" aria-expanded="false" type="button"><span>' + titulo + '</span><i class="fa fas fa-sort-down" aria-hidden="true"></i></button>';
        }

        htmlLinkPrincipal += '</div></div>';

        if (menuHamburger) {
            htmlLinkPrincipal += '<div class="popover-header popover-menu-hamburguer margem-lateral-home">';
        }
        else {
            htmlLinkPrincipal += '<div class="popover-header margem-lateral-home">';
        }

        jQuery.each(item.colunas, function (indice, coluna) {
            htmlLinkPrincipal += '<div class="submenu-column"><ul><li>';

            if (coluna.titulo) {
                htmlLinkPrincipal += '<p class="submenu-title">' + coluna.titulo + '</p>';
            }

            htmlLinkPrincipal += '</li>';

            jQuery.each(coluna.links, function (pos, link) {
                if (link.destaque) {
                    htmlLinkPrincipal += '<li class="see-more"><i class="fa fa-plus-circle" aria-hidden="true"></i>';
                    htmlLinkPrincipal += '<a href="' + link.link + '" title="' + link.descricaoLink + '" data-text="' + link.titulo + '">' + link.titulo + '</a></li>';
                }
                else {
                    htmlLinkPrincipal += '<li><a href="' + link.link + '" title="' + link.descricaoLink + '" data-text="' + link.titulo + '">' + link.titulo + '</a></li>';
                }
            });

            htmlLinkPrincipal += '</ul></div>';
        });

        htmlLinkPrincipal += '</div></li>';

        jQuery('#' + idLista).append(htmlLinkPrincipal);
    }

    const montarLinkPrincipalMobile = function (idLista, item, posicao, tabIndex) {
        let htmlLinkPrincipal = '<li class="abrir-sidebar margem-lateral-home" id-sidebar="sidebarMobileMenu' + posicao + '" tabindex="' + tabIndex + '">';
        htmlLinkPrincipal += '<button class="btn-abrir-sidebar" type="button" aria-expanded="false"><span>' + item.dadosLink.titulo + '</span></button><i class="fa fa-caret-right" aria-hidden="true"></i></li>';

        jQuery('#' + idLista).append(htmlLinkPrincipal);
    }


    const montarLinkPrincipalSimplesDesktop = function (idLista, item, posicao) {
        let htmlLinkPrincipal = '<li id="headerMenu' + posicao + '" class="header-menu-' + posicao + ' header-hover">';
        htmlLinkPrincipal += '<div class="border-conteudo-lista"><div class="conteudo-header-lista">';
        htmlLinkPrincipal += '<a href="' + item.link + '" title="' + item.descricaoLink + '"><strong>' + item.titulo + '</strong></a>';
        htmlLinkPrincipal += '</div></div></li>';

        jQuery('#' + idLista).append(htmlLinkPrincipal);
    }

    const montarLinkPrincipalSimplesMobile = function (idLista, item, posicao, tabIndex) {
        let htmlLinkPrincipal = '<li class="abrir-sidebar margem-lateral-home" id-sidebar="sidebarMobileMenu' + posicao + '" tabindex="' + tabIndex + '">';
        htmlLinkPrincipal += '<a href="' + item.link + '" title="' + item.descricaoLink + '"><strong>' + item.titulo + '</strong></a></li>';

        jQuery('#' + idLista).append(htmlLinkPrincipal);
    }

    const montarLinksDesktop = function (objLinksDesktop) {
        montarLinkHome('headerLogo', objLinksDesktop.linkHome);
        montarLinkAcessoAContaDesktop(objLinksDesktop.linkInternetBanking);

        jQuery.each(objLinksDesktop.linksPrincipais, function (index, item) {
            const posicao = index + 1;

            if (item.dadosLink.link) {
                montarLinkPrincipalSimplesDesktop('headerLista', item.dadosLink, posicao);
            }
            else if (item.colunas && item.colunas.length) {
                montarLinkPrincipalDesktop('headerLista', item, posicao);
            }
        });
    }

    const montarLinksMobile = function (objLinksMobile) {
       /* montarLinkHome('headerListaMobile', objLinksMobile.linkHome);*/
        montarLinkAcessoAContaMobile(objLinksMobile.linkInternetBanking);
        montarLinksPrincipaisMobile(objLinksMobile.linksPrincipais);
        montarLinksRedesSociaisMobile(objLinksMobile.linksRedeSociais);
        montarLinksInferioresMobile(objLinksMobile.linksInferiores);
    }

    const montarLinksPrincipaisMobile = function (linksPrincipais) {
        let tabIndex = parseInt(jQuery("#pesquisaHeaderMobile").attr('tabindex'));

        jQuery.each(linksPrincipais, function (index, item) {
            const posicao = index + 1;
            tabIndex++;

            if (item.dadosLink.link) {
                montarLinkPrincipalSimplesMobile('listaMenusidebarMobile', item.dadosLink, posicao, tabIndex);
            }
            else if (item.colunas && item.colunas.length) {
                montarLinkPrincipalMobile('listaMenusidebarMobile', item, posicao, tabIndex);
                montarSideBarMobile('sidebarMobile', item, posicao);
            }
        });
    }

    const montarLinksInferioresMobile = function (links) {
        let tabIndex = parseInt(jQuery("#listaRedesSociaisMobile li:last").attr('tabindex'));

        jQuery.each(links, function (indice, link) {
            tabIndex++;
            jQuery("#listaLinksInferioresMobile").append('<li tabindex="' + tabIndex + '"><a title="' + link.descricaoLink + '" href="' + link.link + '">' + link.titulo + '</a></li>');
        });
    }

    const montarLinksRedesSociaisMobile = function (links) {
        let tabIndex = parseInt(jQuery("#listaMenusidebarMobile li:last").attr('tabindex'));

        jQuery.each(links, function (indice, link) {
            tabIndex++;
            jQuery("#listaRedesSociaisMobile").append('<li tabindex="' + tabIndex + '"><a title="' + link.descricaoLink + '" href="' + link.link + '"><i class="' + link.iconeFonteAwesome + '" aria-hidden="true"><span class="oculto">' + link.titulo + '</span></i><span class="oculto">' + link.titulo + '</span></a></li>');
        });
    }

    const montarMenu = function (dadosMenu) {
        montarLinksDesktop(dadosMenu.linksDesktop);
        montarLinksMobile(dadosMenu.linksMobile);
        ajustarMenu();
        ajustarMargensMenu();
    }

    const montarSideBarMobile = function (idLista, item, posicao) {
        let htmlSideBar = '<div id="sidebarMobileMenu' + posicao + '" class="conteudo-sidebar conteudo-link-sidebar" style="display: none;"><ul>';
        htmlSideBar += '<li id="titleMobileMenu' + posicao + '" class="fechar-sidebar margem-lateral-home"><button aria-expanded="true" class="btn-fechar-sidebar" type="button"><i class="fa fa-caret-left" aria-hidden="true"></i><span>' + item.dadosLink.titulo + '</span></button></li>';

        jQuery.each(item.colunas, function (indice, coluna) {
            if (coluna.titulo) {
                htmlSideBar += '<li class="margem-lateral-home">';
                htmlSideBar += '<p class="submenu-title">' + coluna.titulo + '<span>&gt;</span></p></li>';
            }

            jQuery.each(coluna.links, function (pos, link) {
                if (link.destaque) {
                    htmlSideBar += '<li class="see-more"><i class="fa fa-plus-circle" aria-hidden="true"></i>';
                    htmlSideBar += '<a href="' + link.link + '" title="' + link.descricaoLink + '" data-text="' + link.titulo + '">' + link.titulo + '</a></li>';
                }
                else {
                    htmlSideBar += '<li class="margem-lateral-home"><a href="' + link.link + '" title="' + link.descricaoLink + '" data-text="' + link.titulo + '">' + link.titulo + '</a></li>';
                }
            });

        });

        htmlSideBar += '</ul></div>';
        jQuery('#' + idLista).append(htmlSideBar);
    }

    const obterDadosMenu = function () {
        LoteriasCaixa.obterParametro().then(function () {
            jQuery.ajax({
                url: LoteriasCaixa.parametroUrlApi + "/api/menu",
                method: "GET"
            }).done(function (data) {
                montarMenu(data);
            }).fail(function (error) {
                console.log("Erro ao obter dados do menu.");
            });
        });
    }

    const ocultarMenuMobile = function () {
        jQuery("#headerMenuHamburguerMobile .border-conteudo-lista").removeClass("on-click-mobile");
        jQuery('#abrirMenuHamburguer').attr('aria-expanded', false);
        jQuery('#abrirMenuHamburguer').attr('aria-label', 'Clique para exibir o menu');
        jQuery('#sidebarMobile').hide();
    }

    const registrarEventos = function () {
        document.addEventListener('keydown', (e) => {
            if (document.activeElement.id === 'abrirMenuHamburguer' && jQuery('#abrirMenuHamburguer').attr('aria-expanded') === 'true' && e.key === 'ArrowDown') {
                jQuery("#pesquisaHeaderMobile").focus();
            }
        });
    }

    cabecalho.iniciar = function () {
        registrarEventos();
        obterDadosMenu();
    };

    return cabecalho;
})();

_spBodyOnLoadFunctionNames.push("Cabecalho.iniciar");