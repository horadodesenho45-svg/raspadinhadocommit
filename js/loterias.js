var loterias = angular.module("loterias", ["ngSanitize", "ngStorage", "ngMask"]);

loterias.directive('onFinishRender', function ($timeout) {
    return {
        restrict: 'A',
        link: function (scope, element, attr) {
            if (scope.$last === true) {
                $timeout(function () {
                    scope.$emit('ngRepeatFinished');
                });
            }
        }
    }
});

loterias.directive('onComplete', function () {
    return {
        restrict: 'AE',
        link: function (scope, element, attrs) {
            if (scope.$last) {
                scope.$eval(attrs.onComplete);
            }
        }

    }
});

loterias.directive('somenteNumeros', function () {
    return {
        require: 'ngModel',
        link: function (scope, element, attr, ngModelCtrl) {
            function validarTexto(texto) {
                if (texto) {
                    var textoAjustado = texto.replace(/[^0-9]/g, '');

                    if (textoAjustado !== texto) {
                        ngModelCtrl.$setViewValue(textoAjustado);
                        ngModelCtrl.$render();
                    }

                    return textoAjustado;
                }

                return undefined;
            }

            ngModelCtrl.$parsers.push(validarTexto);
        }
    };
});

loterias.service('ParamsService', function ($http, $q) {
    var parametroUrlApi = undefined;

    this.obterParametro = function () {
        if (!parametroUrlApi) {
            var deferred = $q.defer();

            $http.get("/Style Library/json/params.txt").then(function (result) {
                parametroUrlApi = {
                    urlApi: result.data.urlapiloterias
                };

                deferred.resolve(parametroUrlApi);
            },
            function (error) {
                parametroUrlApi = error;
                deferred.reject(error);
            });

            parametroUrlApi = deferred.promise;
        }

        return $q.when(parametroUrlApi);
    };
});

loterias.factory("UtilService", function ($window) {
    return {
        baixarDocumento: function (urlApi, modalidade) {
            if (modalidade !== undefined && modalidade.length) {                
                let url = urlApi + '/api/resultados/download?modalidade=' + modalidade;
                $("#loading").show();

                $.ajax({
                    type: "GET",
                    url: url,
                    xhrFields: {
                        responseType: 'blob'
                    },
                    success: function (result) {
                        let link = document.createElement('a');
                        link.href = window.URL.createObjectURL(result);
                        link.download = modalidade + '.xlsx';
                        link.click();
                        $("#loading").hide();
                    },
                    error: function (erro) {
                        console.log(erro);
                        $("#loading").hide();
                    }
                });
            }
        },
        obterValorDoParametroQueryString: function (parametro) {
            parametro = parametro.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
            const regex = new RegExp('[\\?&]' + parametro + '=([^&#]*)');
            const parametros = regex.exec($window.location.search);
            return parametros === null ? '' : decodeURIComponent(parametros[1].replace(/\+/g, ' '));
        },
        ocultarLinkColocacaoTimes: function () {
            if ($('.nav-anchor').length <= 1) {
                $('#titleExibeColocacao').hide();
                $('#linkExibeColocacao').hide();
            }
        },
        ocultarLinkDetalhamento: function (isDetalhamentoPorCidade) {
            if ($('.nav-anchor').length <= 1) {
                $('#linkDetalhamento1').hide();
                $('#linkDetalhamento2').hide();

                if (!isDetalhamentoPorCidade) {
                    $('#titleDetalhamento').hide();
                }
            }
        },
        ocultarLinkProgramacaoLoteca: function () {
            if ($('.nav-anchor').length <= 1) {
                $('#linkProgramacaoLoteca').hide();
            }
        },
        ocultarLinkBilhetesPremiadosFederal: function () {
            if ($('.nav-anchor').length <= 1) {
                $('#linkBilhetesPremiados').hide();
            }
        }
    };
});

$(document).click(function (event) {
    if ($(event.target).parents().index($('.main-menu')) == -1) {
        $('.submenu.active').removeClass('active')
    }
});