loterias.controller('outrosJogosController', function ($scope, $http, ParamsService) {
    $scope.obterLoterias = function (urlApi) {
        $http.get(urlApi + "/api/loterias").then(function (response) {
            $scope.loterias = response.data.filter(function (item) { return item.titulo !== document.getElementById('tituloModalidade').innerHTML.trim(); });
        });
    }

    $scope.ocultarItemCorrente = function (titulo) {
        return titulo === document.getElementById('tituloModalidade').innerHTML.trim();
    }

    $scope.definirClasse = function (modalidade) {
        return modalidade.toLowerCase().replace(/_/g, '');
    }

    ParamsService.obterParametro().then(function (parametros) {
        $scope.obterLoterias(parametros.urlApi);
    });

    var alterarAlturaItens = function () {
        var heightArray = [];

        angular.element('.slider-text').each(function () {
            heightArray.push($(this).height());
        });

        var getMaxHeight = Math.max.apply(Math, heightArray);

        angular.element('.slider-container li').height(getMaxHeight + 50);
    }

    $scope.onShowAlterarHeightItens = function () {
        alterarAlturaItens();
        return true;
    }
   
    $(document).on("DOMSubtreeModified", ".slider-text p", function () {
        alterarAlturaItens();
    });

    $(window).on('resize', function () {
        setTimeout(function () {
            alterarAlturaItens();
        }, 500);
    });
});