loterias.controller('cardsPaginasInternasController', function ($scope, $http, ParamsService) {
    $scope.obterCardsPaginasInternas = function (urlApi) {
        $http.get(urlApi + "/api/cards/paginas-internas").then(function (response) {
            $scope.cards = response.data;
        });
    }

    ParamsService.obterParametro().then(function (parametros) {
        $scope.obterCardsPaginasInternas(parametros.urlApi);
    });
});