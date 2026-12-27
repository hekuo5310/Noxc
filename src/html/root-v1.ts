/** v-1.top 根域名落地页（自包含，供静态托管导出或 Worker 按 Host 直出） */
import { reverieRootCss } from './reverieRootCss.js';
import { techRootCss } from './techRootCss.js';
import { liquidGlassCss } from './liquidGlassCss.js';
import { CLOUD_INLINE_SCRIPT } from './cloudInline.js';
import { ANNOUNCEMENT_CSS, ANNOUNCEMENT_BODY, ANNOUNCEMENT_JS } from './announcement.js';

export const v1TopHtml = String.raw`<!doctype html>
<html lang="en" data-lg-root="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>v-1.top · Noxc</title>
<link rel="icon" type="image/png" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAfzUlEQVR42u2beZRcVbX/P+ece2voqp6ndGceyUQSMgABHoRBQBkVOqCCCgoogj6cceoEUfEJoqL4HBBFxjQIBI1GxCTMhATIPIeku9Pd6Xmq8d5z9u+PChGUp8/5rfd+d627eq2q6qq7v3ve+3vg/1//iksUJ63yaFhm/u/J3iDmj8D4PyH367S98uOXJOZduf7TR79/dQMAjaL/1wre2Cj6Na0L6IUfeuayMZdv3xO7eFDKGva6c/79iRkFhP7XucMhPz90nXntb8+Z9pFdz9VdMyCcdVDM2/ZlOfOg1F/4yhoR1CGQ/unu8I8xvZNWeaCENSeHb7/s/tkzrt708IvDs5bvbK89VnxrfZV1LiSaLAlsWDflxHlXrL2CJmUbGv75rvC3Iy6iCt+i5PUvf/ySr9c8njjl+lzFyKtfbSmN5Af6HWGOWElEV9bHyQ0FOHFuoMNSEhnuO3firpk/vfmsgzQuUSxd6v5ZAHh/g3NrWAJKucPRffoS+VZFhX/P1rlXPMCYz3YOjahLqBylpWnb1RmaWHmUohKPaNIw3JthoCWljSY3oEdUPt2evRnUJaxeZeB/PACNuqClpVzd8B8jRqdfzV3fpPoQUfdd+osr9ladcFt3WxYdDtm+/kCPmp4wtZMToIXBrgwD7Rmqxha5wUgevES0LD6UTUaC5wSUqumSf6YLeH+V8Cx1Z178o6M2qQU33BOvPtGvkOzMi9/xzc1KfZXz7l5j2dmBHlOtnOiy+qjSHiQrPfa82I/WVlxOXGo4YmonJIkNdD40q6Lti8tvO22rQhRNyv4zAfjLUk/DMsPWa9zCC5pOfbmt+rd9VfNnZErKomlbnOhKjj61pmK+u3jzdx/rG3XEW1Ilo8aV1sQchPrgrjTGQ/yYttkh3yQrErpUHXxuUtGrH9j4owVf3bH2ri4aRbNGyf/QICiKk1YbgGXndvlXNZlX+m3dFOUyQXTqTG/xmaXyzuOiZNo79b1NG9uPu+DEunseeZVXOmoJB/OitXViPFM3pRJpa94/prjny89/d/4dSuEOF0FLleNfcP1ZF2hoWGaampRlDSHAb+ctL3PWTiE7KMkS473/HNSSBl8lJEAm1LjKkmPqbrnnhW3l3R1fLHXT7+stmuBphSnxuocrBjd9+13TnvrGZz97bY/aIt6ka3/l72Z1weQbV2lWQ0NNlzRN3yL/zEzwX1dwh7QjjUSmXb72E5Pev+XRV1auTJTOuesTevov3SV39ARfeEbk9rU5OTgcSMaKC8QGN/94W+/MU34y65jLnvhQzWXtuQmXb73n7CsfnPpX1RP/4DJZvWleX7TasObkEOC4y39zbquM/lJXunJWYEqpkQ0Pvntubt26trKb6hdOpLo8Ih6oUybAwS0tfPnO1nB3e9wrCvbdnV5/4aWNjXeWLV16Wf9hYN/+9ZrnYhPH5cqrJqaQUX0ZieTzeSlP+mLyuY7i3PC+2ZkDu257+KOtb3DBhiZN02L7Zu4p8ntBBFDqvx9L1B8hfkjwCz7YdNQ2b/rSQb/+nNbdFuNSoc2FykS1+eA7qwizXamn1rTYE95zYkmpH7onl+/QLzyyH1UScvoxZXLy3NLBdCa/73fPtNyXCHm8f9SIc/uLyhbliopnZWPJchcrJdSaQCCwYEOwaTCZYSKp/nQySG8tzQ39emp48NHlPztr3WvCntS42rAIaroWyfQtyNI3iR0iohaD7ly9Wq1ZtMjyJwBRh7uxQ1/08Usaax5PnHd9W7bqw32Zcr+y3rqh1hSZ/rwurvKJViVCne5noV5/9toX+rqnX3jy2iCS1E/+YJ0sPCam7rrpKCaNrWDDti7+85EuHvn1Acwx4+HISYQKtIaIQmIR66JGiUGjcTgr5ALFUBo9NKB1/yAwBF5/LyMY/N0M6fjWyh8vXP6mafmT1yQYMAVXmWgdn64eemPyEtO0+M3Tqzp0iyzDHPObZz6YqR33uebe2rqBtkGUTVvtKVM/JUluMA9a6GsdtpaEmVDdvXz3HTPOm3P+gx/a1Vv1zVI9bNbcf6qpK9Fc+YXnuffhbkHFpPTYkZJ462yjIUxErIr7TmtQ1grWggQK5zQaiGlL3BcSEZFIBMlktdvb7Ht79ynIWCoi3U9+6aKSHX6F5/VlbIlvXLWPqvU8ynzBKK3QWtm85UBfXu/Y0ReuuPP7rzxE03GZRhG9VP2xtSgQdcpVKxe0RCZ/70B63FwnjprqXNi8JWMiMVRxpaJ0hE+mP6B98yAmopzNIyV1I8yM2HNnPvejU1aOmPOdC6+97vRlF501mrMv/a3qiNZz4uwint1vyR49jeKo4Gshl4dcBoI8uECwVuMshIGApXA7wCk85agpd8ydapk8Cpt1EXXiWE/3ZGFcBSgLg8NgRABBKRAUOIfvG8oSEPVgU3u48zc7M9c/dF7Jz9/MEjxQsivYfGurmjCXVDYvwzk/FTPe6JlFhLmQ9GCevS8OUz8lLvGKuMtmfVNaFlCjdj1YkU9tBgiHw+yUsVXqg198Kdy+MfRmnx/hlAsn89hKx9UzQp7Y7tje45M0EB4WVIFTqEDwHCgUzipsRjC+MKYOJo+GmjiETsznjnGM9LBrh7Jy0vUZrjgy5Evvr1bZrKhEBGW0RgRyVjGQs7Jv0MrOQSsnjI5PmVxe/JB6bOC9Teeou/4QBAMwds4740O6/m1BWklptTKxEiFZoejYnSPVYwEJc/moqRhToouD9nVzqvZdse6Hx3xl14b7hj5yzr21O8fNvHXTxraxz29Mq8TCCapz7Dh+sVtz9XzHgpI8z7cZ3jXV8tQ2je8pbAiSFyQQxCrIQzgsJKIwbbpjwayQ2uI87a15XlgvrH4xSmtEUZEI9N0brM7HY/o3vxzStQzrU+aVKE+hIkYp36DinlJlMa3GlRo9ucLXy3dm7ewqVDKqz3x5zsfufvbSor7GRtFr1iyVggs0ipYliolXbH0uVTvtaBOmbVeLM552VI7QtnVH3kSTRZTo9gMjoge/snH0wh+opYWi6NLTlo15fuZRK3MnT5o61NrlPInoIa+UK6bmWVAesu+g5dZ1Ee66yHHDcsvxkw2rdsGG1iiedjgLLgcYx8RJUFMZ0n8wpHU3DHUX3EFFwfcVeT8CRQI9IXVVOUqnRtn+627ufl+Ed59XT2gFz6jDqdAJGAU5Cz/dng1PPyLmfW3V0JL/PL1kaeMq8ZaerEIA3bC1SSmFO65445X0d+bbXi3C5pTNDGAzLmnqRgd2dHTnbRcUPzR3048X3q4QR+Mq7zMLbqtcO+uo32ZOnzTVGRuq0iqdohhSIU/vDfjheljbFeG+xZZv/yJPNBHlxFF5duw3hfIzD6Rhar3wmYss8cwwzz0asu0FxfCQxkQd0aRDgpD8YA66BqF5CAaHad+YZteveqheUM4H7s+w7pVePKNw7veR3SiwAlED9QnDQBYZX+rPApjRxeG06DU1LbactMq7+9aTN0y55Omv9JfWLMkNJSguSZPo275ibtnupY/cfs7a3cC8K9f567fipOlkmXz1jqbcaZMmh9aGAwecR1oQCxbh+JGG8UXCgd48V99tmDcxzmfmZ3jXjz2yWQ8dAePABfBqc571LwS8b36U6PEe3//lMJt3K6JJId3jGDVOU1WsyGWF7l5HZZkmGYuwZ2+O/me7CCeW8Z7v9/HiTUXEi2OIgFK/B0IEWrKOckFlrUv/F4WQKBpRsnWxN8r/4uowVlE5yd/+hWe+f+qyw8OOZTgWo2lSdtr7tnxj+Ozp16WLXBC2hX6ZE9r7PBRgrXBkRUiZB3UJxRkTHbms5dPLPfpSEWZOyDE8CPuaPSrLA6471zBzlEdFQuMkZFdbSCqnQDk27ghZND9OWbEmlxcGU+DHNEY5HvltHw//sg/PQLYoyadOdXztg6OwTjBaFSpCYFVHSIgL59REvO9tSP+kcW7isgYR06QKgfBQM6SEpaAgv+7KvSfF+tarmU3kaRTdCCxdqmzDYjFNTcq+5fKXT989b+J1Q0UuLOvN+587XvHjFyzNeY8IIE44Zbyi2hN2tIU0PqrY1xaDmMKogHHJPGt2KN59iuLs+R7jqzyG00Iq4whRjKmNIkAYwNTRMJwRBoYEEYjHNP1pS1Fcs3nbMGEOdMTiDQ3z7cdjXHbGMEeMT+KcoLXCCQxa4byRRgF2WilHAiwr5KA/6gYFUPN/sD44rPWlyi49VFouWoJaceaK6LU1dbcOj4uKbc+pb52meGB9wHN74sSiChs6VKi55eeGoirLubMMZyyANZst+zuE448Qpo6MctY8qEgaxpR59A06MIUnUkAm6xAHoSjyWYcDPF/j+Ypn1/fx1MspRtd47NsXYKIKKwovDMi2O26813D355I4CsJrBfsHHJuT1uWixs+H/BKgqTAMtm/WDsvhTc3rJjOLlmDWLFVh/dLWz2Yn1U7v6czbi0Y48/wey73ro0RiBY3ZUCFZ4fg5wqUL8oxIGsaOiHDkmIAibZg50ie0iiAUciH0pC3KKEQEAcT9XhMWwQJR3/Dy1kGWreijdV+Oc86tor0tS2ZAiJQINhSsU5hIjp8/YdnzngrGj4qjFTz6akhJTMLtmZg/3Bkue9+Uopt2rVrlNTU1yZ+YB7yxcRARo5QKD7Zmrn7LQ/qLB8Va06v004OK+/qjeFFNGAChUKJC5kxRfOJ0x7dXWD58RozuAWFGTQyNo3cIRBwiCqcK0UpEIVIIVuLAOciJEIpgBcLQsW5LiuZ2Sxh6HDyYpbc3j4qAsw5EEHF4RpHpDbhzRR83XhXnl7tDtgc2mFId87vacr+5clb0EqVU8BeNxNaJ+COVCkVys5b3RB/LVYrqy4rq79Kqf9jHU0AILoQFo3NUxxzNXXn2H8yxcEqSOaM1mZwgDvLha9FZIYcwdlIAAAqCWyeEAiEFrQqKfAhTJyYZzqZpbbPsa87R2+/QRsEhABCHQiHGo7PDUT2jhJeC0NWVxDyb5tnLp3mnKKUsNJbACfWUnltO7vH+PzkROqT5QETK7tvjbhlf6+RH45VrqnVm8V5HFAjDAgA6APIhc8Yp3ndCnKQP46sNmQCSMUUqC1G/oOlMwOE8VajdCwHOihA4CMVhUVinyAeO4hKfnXuH2LolQyzmkR6WQuqSwl8nDqUV1jpcSuipKuUpnJteHmeE4YmHP//ADR/bkv7UGZf8/Izq6sQRtRVFFa1dOfPMi9+7rfW5D338TQFYJeIppULJ549/5AB3Br6e7GWyLkh4pnkgBOvjrENCXbCAQcvUuhj/fqqhZ7AwU8kFwoGegNZuy7zJUXYfyNPSnef4mcXkgkLtjxRAEBGsgxBwTuMcRDxFJOKzvznF/U2dFMV9RlRrNm7Io6OF/0FptBHCdB5tPKa/p56J80ugFeVaWoKbf/BMbOq0mhU3njEm0dyT4qW1e3j72ya6SKJKP/KrTZPf1AJe8/mWnuCtd+73flJeJDW9LYP2rC0RUz8iZNurHjqlC3V8HmqKhS+/W9HckeeGppDqUsuUep+xlcLXH8zQ2au54TKf57cE9KcVpxylSWcd+pAbWBGsKAIpNIKBgOcbVj3XTSTq8WpLhp3PZ5j3tlLaDqQKVoNCFIi1qJylbHIp499ai8kaHmvspSa/VV14so38xw1nHL/mpWa+cu+2sGVru8Jm1SXvOdZ98ztPavLu1j8CQES0UsqmUjL//nb7cFwHUZ3K2Ro/Zrr3azo7DTonEBzyuawiUhzS0ZXnR79TtPUoptU7Nu0PqCyxXPv2BGVFmkTMMKLSI2tDQusKGi9YP9YVQAidwgGhc2gHxtPccU8HJxxXwqxTijliUpRd29NoTyMUoqaXKCI6rxLKFC/f3w+bDnLs3G5u/NgUTl04DnDu0s/tVi1rD3qjJ8e58/uLwyefbvOefmbHctn/yVXQYA6PxBqlMHxcArV3bA9erCxiZF9f3r7ryIT57sosH3/CEEso8jmNdo4wp/AQPnGWZWyFYmKt4bHns9z2oOAlHWEOpo523PjeBDFPEwrEY4Z0JiS0BTcJcVggCAsBz0mhPA6tw4sobvzmfto68sydE+flV9JY5+EZjRPBK6kgh4K+/UzyBpg+SrPouFKuee90fOMTBBbPU7yyY4Cf/2Y/77xoln3hxQPmqo8tb7vivHHzbr/5xc43WMDWJlTTYmVHbczcUlcfG9lxYCg8f2qxF9WwvhUQjQsUygmSV8SU42NnCxfO9RjOKsJQOPfoKGWJgNLSCKmUJZNzxHxDaIV7VvYweXSE2VOLiPqGfKhwoSJ0gucbsnlL6MBoTSLuM5jKIc7iQsWL63Jo42OMQrQH0RJy+1qYN6qNz183nhP/7QgqSooOZRNBQgsIr3ZZVKKEj31kjnv4l/vNNZ9akT5yYukFt998dgcNDYamJqt+b/rId17Ozy4pVmt1PtDzRsT01HKtQDj55iyr2yP4GiQEmxU+db5j8XxDR7/gmYIpKyAeVWQCKC5SfPfBfuZPjzN1bJTN+/Ns3j3E42uGOWpGgnedXY4ThfE02/amqKuOE41qunvz7Gse5rdP97K/OUQpD5RGlEa0h4qUoDu38ekLFDdcdywAA3kYHs5TVWyIeor+tKWlT8gEmhE1nn3o0R3m819ZlRtdbc7bsfrKlZzU6LFmaXiYH7C4qUmBkhxuyYgS3y/2lUwt18pKId0MZwojK+WEMAdVpcKiIzSdQwK60HY6BYEo+tKQysBwWjFhpM+q9RniSc2UMYbhIUfHQc2vVg7TtLKf4mLD6ue7+fLXW/j1k734EU1XX8Ad93awZ1ueubOL8SKaUNQh4RPY5o0cVb6LEVVRrv7CM3z6S8/w4ivtjKyIoJXQ2mfZ26MI8aiv8cIf3rXJXH/jE4OTxkTf9ofCA5jGRtG3XzPTfWPNcF1FubnFZW1kXm1El0aVUqog9O2rLAdzPr6GMAszR1lOn61I53QheNlCQVOoSwSnFOnAMaI2wsadabbsSvHTR/p4Zm2eaFLjBHIhHDHB5+YftqO0z649aWIRx+wjS9nflqa7LaB2tE80ZujpAV2URJPH79vJ/v5SVjydoi/i84uuGA/8bDMLJsdI1pTT3id4vkfEWHfDzS+Y23/8wr5TF9a97dkH3/0sNHrs/73wBQtYVLCCIKlPG1MZLbHWuvqkVup1HBIfB0GholNGONAtpLKKREyTiCqiUUXgIHCOvAMbCqErzPtPX1hCJGLo6BZM1OCsYHxHa2uGx57ooazYQ5zD05p1Gwa55bu72bMrg4tqmlsDEgmDLoriaZ9AV5GdfR7HfOhMfvHYmey659/Y8bP5lE2Ywydv2UznIGRDRdLPu49+6lf6Z/esX/2ZD049YeVPLniJkxo9eKPwbwiCnmfmRCJIUcQTXxdSFIUtC6URIC+IKnRYBw4obn44x/lHa9bvyBGLaN5yTPxwKlNO4UQI85ZRI6LsbUmRHrLoiEIOla8udLzwUpaIEVwoJJKKmdOTvLx5iOyQ4uJ3j2DDlhQ7titQCXJejLELDZ86Ey6b4ogfqiJ1PqRyfBGtT0BnX5r5k5Kyb8dBteqZV/u69n/03Gqlhv7Q7N8AQPvO9QpgICv9RQa1LWcZyAulEUXoQCvFqFIpjLB8AaswUcVTL8FTa/OFMa/kmDIuyphan1zOIarQpcVjHuu2DPK9u3sRU9C0iBToYkaTzYRknSIS1fR3h2hlGFMfI1kc5ZSFpXR3BLTbKJG6ONe+Q3PNdKg9RGs6mAn41oGAb7ZGyfQ6jkiGLJwYoSSGvWlFsyeiVv854QF03ZR5AlAVdbVxD04e7fHYvjxDgRzemx1ZL5C1YA8N2sTh+RrjKaJFCo1iw84cSgn5EPJWUNrQ0x9w+886yQUeRruC9l3hFhE0oLXgnEP5iifW9FNfEyM7qPjM9/p4taaYy69O8Pz1Hl+abqhFk8qF3H4gyzGbhK9u9LBbPdSOV5kwWlESj7Bzb5f60bItTJ9eczOgqJkh/631+FDoqo6IYHXEl47hPAczMLG48N7CyQYkxFqNBCHKOZxzIA4XCqKEXz2T4bjZcUxEEVqFMsJwzmFdYRkQWIfxNOq13lcVmiJxDgkcRhT9/R73r3ZMeGsVZ83wuOZIj6MThWfIBZZlPQE3H3Rs7IrAPk18p0VyIO0dnPGe8QRBaC+6Zo0Jg+DWLSve+SwNy8ybL1TfBIDqqGnd5jCjnTNind3RZ82kksLbsyf5jC1NsX9I45kQd0gIJQVNiggKRTYUYr7BiuDyiqrKKMVFQjIeoaYKNm3IFKY4ocNmLcoKkaiB6mJyI5OUzyzi/Hk+H5ikOC6pDgke8vPugG91KV7o8aBF4221+B0Z6iqhpQuiMcvoEb4945LleuPOgeft7g99QqlVhqbFf5Zj4C1ZhF1SaMqX3rMnzK7JuQ+eMDpWme7N2ft3WHXaaF9XFfm8cwF87dEQrywkONyHC0oJ2kJNqaYooUnlCoDHPMPvnuqmoyXLRz5ax5rVHbj+HEGxIRLXlI4rgpEJ0jUJykZHOG+q4qoJiqPiBR9P5UIe7Ar5TodiXbcPzeDvctCSoVinGRgQXu31UCrEJ8v7r/8d/UUnqIWnHvs1pZQrbLqb5C/mB4jImG9uCO5YMMY/LSKwrSPrqoq0BL2BOv9TWYVWCpMDI2gDyvjYSBxE8YF3eMyYaEjnIMhZvvof+8gNwYWXVvDM+kGiFTGKR8ZJxeL0WI+qUsV5k4UPTNFMK9WA0JUOubfDckenYtNBDa2KxI6AY8YYquMpHvhxB295RwVrX8owOGTQkTgq3enCaJWqLU3u7Dhl+5Hqqnn20GTrzwLgvX6nvmQ1RinVDLzlG6/kry2L+1dNqIzNMFEYjES47jqfdbtC19KqdHd3QCojuESSU98WY95Ix8v7LTNR1JRqDvQFzDy9gtJqn/4iTd1JdbR1Gjp7FRPL4Yq5wvvmaEYUG8CxuTfPXS0h93VrWrs92AOx5oALF3hMOdtQVKTRXjF7dg1xzLxiXtmQQrIOjcKWTHRRE/PGql2fV1fND2gQQxPur2KINDaKXroUASUiom7bYC8tinChJ/lJI0sZZ10srgmcU6Kt1fSI5cyxhmrl8bueLANZg5exLHslw9Y2TUszdB00xCKGk2cZPnCy4R2zCmYehJbHDoT8bL9jZZdHJmOgHSrbLfNr4aipMG6sR95qbKG/IeIXnvP2Hxxgy6Y80epimw+qzEiv9fHW5WNO/+8Evj9JknqNcdGwTExhjsZdwF1cKf7lF2Xqn763+aZ9g6MuLo11hmXFvueNTlD6bjh1ZEjTc44HVwQMdmfId2hIesw8MsLH3+Xxnn8z1CUBLC915rhvv/Boh2bXsIF8FN0DsZ05bMsQl3+gmOlTIwylIZUtjIuVUiglpAKhqkYz899K2dLvXJiNq2LpGzxzcu9VP0IU0/mLqHbqz/GAlzWhm4DXVsryyCPFdXcetbYjqJ9K2O5IlOro2CjlpY6OHRoyeSaPVzScGOWdCzUzRyjAsbUz4KG9wqNt8NKwQfDAaaKdDtmdxrX0I+kh8C2f/OgExo1JYB3kciGepxELeRHKq4WLxmvW9gVy+peMjezQ3vwx2y9+6gczHmhoKCxv/q40uS0NSAOo6SLe1ia0Ol8Nvfeih9/6YMZ7IhUWj6Vv0OVcQhdPiXJpA5w7P8bRYzS4kPX7Qq5f4VjRrNiUNkjEh5jG5AWvI8A19xO29yPZYRQWpQySg8HhkJ7eDE8+1cnLL/Rz9ImVnLZoBGCIRS1JbaVSuVDnov64ePPnnvrBjAdOOkm8piYV/sPZ4o2Nr8a4YNy43S8fvLG5s/aCo2fk5PgZTkaXaZ0ecGzc7fjdduH5A5r2nA8xA0mN9sBPh8jBNK5tEOkborDbEpRSgEYc+BGor/doackTpC34HoQh7718LAuPreBXz6fkQK9vu1Ixz2vtvHXPT2o/xkniseYvF/7PArBxf3/5c33+lL1D6ojQc0fj+3M9w4zS8khJREFtJN2y+cV01QvbKuM7W3JhW7/20B4UaUiAH3HovMUNZpHeYaQ/BflMYSulFSh9qKAqBDilpDAnzDt0VKO1AmuxEmXcjCriEWW3bk4YokVMq2q/advd9deDmENMgr+KZuv9FzsBpZSSrFU1ztl5xjcTMSjf5FeV+t69yXR2h/QONz9w1/6WX/ymfXLkiNk/zVeNnq2Mdb6XQaWttj05XDqHy2SRMIdCUAbEM4V9jDtUTL3u3JRTBSC8qEJsgIiPrqhER8tdOos72FXsFUeGB2fX7f3w03dOvPtvFf7vc2AC2PydhuR5q75wS1u25soMcVS+32qbVYLVh1Rb4AOJQ7AoDIhDxBXWI6IKKy4soFCejy4tRpWXOxtGnOvxPe0MNUV9q0+d0Hzt3bfM2fx6TuM/jCwtIqoJ9JbVb/zcjEXIFpAlIGoJ6jWO4QkXP37mtqH6xiGqjw2cQvKDonBWu1CLOFXgcMqhrZADHEoEUQqNB9G4qHhSJFHsHJ6WlKe9PBTr3n3jK/tuWn/XpO//IaHzX39k5jCVtUCeEEEfdcETF7elKz48FCaOy+syrAvB5UFC9xqRRaFBG5TywYuDF9fOKzQCKoRoPkXcG9xYlxy+8yOnrrrzqquuGniNyPH3ZJb/fU9p/UEVtujiXxyzb7jy3OEgeno29KeFKpmwKoYjAsoHDEoZtAblhvFtKhM1dkcykl8ztnz40TU/nf+kUoU9fqG8/fsfpvjHHFN7k4e96rrHRu7qKZ7SmTLj0xldkwtVkXOQLDL5qC9tCS/YO21kas9PvnFmyx/zlxfZvyXQ/Qs596Jff3bwL6LJFw5S/sPPEf7zDio2NuqGrTNUU2f1m/9mTZfwP+GgxP+16/8Bps0xTVkvruMAAAAASUVORK5CYII=">

<meta name="description" content="v-1.top — Noxc public subdomain service">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Redaction+35:ital,wght@0,400;0,700;1,400&display=swap" media="print" onload="this.media='all'">
<style>
:root{
  --paper:#ffffff;--paper2:#f2f6ff;--card:#fff;--ink:#0a1b33;--body:#3c4a63;
  --muted:#6d7d99;--line:rgba(10,27,51,.13);--line2:rgba(10,27,51,.07);--acc:#0b57d0;--accSoft:#d7e3ff;
  --blue:#0b57d0;--red:#ba1a1a;--radius:10px;
  --serif:"Redaction 35","Noto Serif CJK SC","Songti SC","STSong",Georgia,"Times New Roman",serif;
  --sans:"Redaction 35",-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  --mono:"Redaction 35",ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;
  --ease:cubic-bezier(.22,1,.36,1);--easeSoft:cubic-bezier(.4,0,.2,1);
  --dur1:160ms;--dur2:280ms;--dur3:420ms;--dur4:620ms;
}
@media(prefers-color-scheme:dark){
  :root{--paper:#101315;--paper2:#171b1e;--card:#171b1e;--ink:#f2f0e9;--body:#c8cdd2;
    --muted:#858d94;--line:#2b3134;--line2:#3a4246;--acc:#a8c7fa;--accSoft:#13294a;
    --blue:#8ab4ff;--red:#ffb4ab}
}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{
  height:100dvh;overflow:hidden;color:var(--ink);background:var(--paper);
  font-family:var(--sans);-webkit-font-smoothing:antialiased;
  background-image:radial-gradient(900px 560px at 12% -10%,var(--accSoft),transparent 66%),
                   radial-gradient(760px 520px at 100% 110%,var(--paper2),transparent 70%);
}
a{color:inherit;text-decoration:none}
.stage{
  height:100%;display:flex;flex-direction:column;
  padding:calc(20px + env(safe-area-inset-top)) calc(clamp(20px,5vw,72px) + env(safe-area-inset-right))
          calc(16px + env(safe-area-inset-bottom)) calc(clamp(20px,5vw,72px) + env(safe-area-inset-left));
}
/* ── 顶栏 ── */
.head{display:flex;align-items:center;gap:24px;border-bottom:1px solid var(--line);padding-bottom:14px;flex-shrink:0}
.brand{font-family:var(--serif);font-size:26px;font-weight:700;letter-spacing:-.035em;white-space:nowrap}
.brand i{display:inline-block;width:9px;height:9px;margin-right:10px;border-radius:2px;background:var(--acc);transform:rotate(45deg)}
.nav{display:flex;gap:24px;margin-left:auto;font-size:13.5px;font-weight:600;color:var(--body)}
.nav a:hover{color:var(--acc)}
.lang{display:flex;gap:2px;border:1px solid var(--line2);border-radius:8px;padding:3px;flex-shrink:0}
.lang button{font:inherit;font-size:12.5px;font-weight:700;color:var(--muted);padding:0 13px;border-radius:8px;cursor:pointer;background:none;border:0;min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center}
.lang button.on{background:var(--ink);color:var(--paper)}
/* ── 主体：单屏居中，不上下滑 ── */
.hero{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:0}
.eyebrow{font-family:var(--mono);font-size:12.5px;letter-spacing:.28em;color:var(--acc);text-transform:uppercase}
h1{font-family:var(--serif);font-size:clamp(38px,5.4vw,76px);font-weight:700;letter-spacing:-.055em;line-height:1.14;margin:18px 0 0}
h1 em{font-style:italic;color:var(--acc)}
.sub{margin-top:16px;font-size:clamp(14px,1.4vw,18px);line-height:1.7;color:var(--body);max-width:660px}
/* ── 域名查询框（dnshe.org 式单屏） ── */
.checker{
  width:min(100%,860px);margin-top:clamp(24px,3.4vh,40px);display:flex;align-items:stretch;
  background:var(--card);border:1px solid var(--line2);border-radius:var(--radius);overflow:hidden;
  box-shadow:0 14px 44px rgba(10,27,51,.06);
}
.checker .field{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:0 22px}
.field label{font-family:var(--mono);font-size:12px;letter-spacing:.1em;color:var(--muted);white-space:nowrap}
.field input{flex:1;min-width:0;height:64px;border:0;outline:0;background:transparent;font:600 19px/1 var(--mono);color:var(--ink)}
.field input::placeholder{color:var(--muted);font-weight:400}
.suffix{position:relative;flex-shrink:0;border-left:1px solid var(--line);display:flex;align-items:center}
.suffix select{appearance:none;border:0;outline:0;background:transparent;color:var(--acc);font:700 17px/1 var(--mono);padding:0 38px 0 22px;height:64px;cursor:pointer}
.suffix:after{content:"▾";position:absolute;right:16px;color:var(--muted);font-size:13px;pointer-events:none}
.checker button.check{
  flex-shrink:0;border:0;cursor:pointer;background:var(--ink);color:var(--paper);
  padding:0 clamp(20px,3vw,42px);font:700 16px/1 var(--sans);letter-spacing:.01em;
}
.checker button.check:hover{background:var(--acc)}
/* ── 状态条 ── */
.status{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:18px;font-size:13px;color:var(--muted)}
.pill{border:1px solid var(--line2);border-radius:8px;padding:6px 15px;font-weight:600}
.pill b{color:var(--acc);font-family:var(--mono)}
.pill.live{color:var(--acc);border-color:var(--acc)}
.pill .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--acc);margin-right:8px}
/* ── 细线指标 ── */
.metrics{width:min(100%,860px);margin-top:clamp(22px,3.2vh,40px);display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.metric{padding:clamp(12px,2vh,20px) 14px;text-align:left;border-right:1px solid var(--line)}
.metric:last-child{border-right:0}
.metric small{display:block;font-family:var(--mono);font-size:11px;letter-spacing:.16em;color:var(--muted)}
.metric b{display:block;font-family:var(--serif);font-size:clamp(17px,1.9vw,23px);font-weight:700;margin-top:6px;letter-spacing:-.02em}
/* ── 合规声明 ── */
.legal{width:min(100%,860px);margin-top:clamp(14px,2.2vh,26px);font-size:12.5px;line-height:1.75;color:var(--muted);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 14px}
.legal a{border-bottom:1px solid var(--line2);color:var(--body);font-weight:600}
.legal a:hover{color:var(--acc);border-color:var(--acc)}
/* ── 页脚 ── */
.foot{flex-shrink:0;border-top:1px solid var(--line);padding-top:12px;display:flex;justify-content:space-between;gap:12px;font-family:var(--mono);font-size:11.5px;letter-spacing:.08em;color:var(--muted);flex-wrap:wrap}
.foot a:hover{color:var(--acc)}
.foot{flex-wrap:wrap;align-items:center}
.foot a:hover,.icp-slot a:hover,.contact-slot a:hover{color:var(--acc)}
.icp-slot,.contact-slot{display:none;align-items:center;gap:8px;white-space:nowrap;color:inherit;font:inherit;letter-spacing:inherit}
.icp-slot::before,.contact-slot::before{content:'';width:1px;height:10px;background:currentColor;opacity:.3;flex:0 0 auto}
.icp-slot a,.contact-slot a{color:inherit;text-decoration:none;border-bottom:1px solid transparent}
.icp-slot a:hover,.contact-slot a:hover{border-bottom-color:currentColor}

/* ── 交互：与控制台共用同一组缓动，只动颜色 / 边框 / 阴影 / 滤镜 ── */
a,.lang button,.nav a,.legal a,.foot a,.checker button.check,.suffix select,.pill{
  transition:color var(--dur1) var(--easeSoft),background-color var(--dur1) var(--easeSoft),
             border-color var(--dur1) var(--easeSoft),box-shadow var(--dur2) var(--ease),
             filter var(--dur2) var(--ease),opacity var(--dur1) var(--easeSoft);
}
.checker{transition:box-shadow var(--dur2) var(--ease),border-color var(--dur1) var(--easeSoft)}
.checker:focus-within{border-color:var(--acc);box-shadow:0 18px 52px rgba(10,27,51,.10)}
.checker button.check:hover{filter:brightness(1.10)}
.checker button.check:active{filter:brightness(.94)}
.lang button:hover{color:var(--ink)}
.pill.live .dot{animation:tdPulse 2.4s var(--easeSoft) infinite}
@keyframes tdPulse{0%,100%{opacity:.55}50%{opacity:1}}
:focus-visible{outline:2px solid var(--acc);outline-offset:3px;border-radius:6px}
/* ── 入场 ── */
.rise{animation:rise var(--dur4) var(--ease) both;animation-delay:var(--d,0s)}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
/* ── 紧凑屏：压缩间距，仍然一屏 ── */
@media(max-height:760px){
  h1{margin-top:10px;font-size:clamp(32px,4.4vw,58px)}
  .sub{margin-top:10px}
  .checker{margin-top:20px}.field input,.suffix select{height:54px}
  .metrics{margin-top:18px}.metric{padding:10px 14px}
  .legal{margin-top:12px}
}
@media(max-height:560px) and (orientation:landscape){
  .stage{padding-top:10px;padding-bottom:8px}
  .head{padding-bottom:8px}.brand{font-size:20px}.nav{font-size:12px;gap:14px}
  h1{font-size:34px;margin-top:6px}.sub{margin-top:6px;font-size:13px}
  .checker{margin-top:12px}.field input,.suffix select{height:44px}
  .status{margin-top:10px}.metrics{margin-top:12px}.metric{padding:7px 12px}
  .legal{margin-top:8px;font-size:11px}.foot{padding-top:7px}
}
@media(max-width:640px){
  .nav{display:none}.brand{font-size:21px}
  .checker{flex-wrap:wrap}.checker .field{width:100%;flex:1 1 100%;border-bottom:1px solid var(--line)}
  .field input{height:52px}.suffix{flex:1}.suffix select{height:50px;width:100%}
  .checker button.check{height:50px;padding:0 22px}
  .metrics{grid-template-columns:repeat(3,1fr)}.metric{text-align:center;padding:10px 5px}
  .metric b{font-size:14px}.metric small{font-size:9px;letter-spacing:.08em}
  .legal{font-size:11px}.foot{font-size:10px}
}
/* 极矮屏才允许局部滚动，避免内容被切 */
@media(max-height:430px){body{overflow:auto}.stage{min-height:100dvh;height:auto}}
@media(max-aspect-ratio:9/19) and (max-width:520px){h1{font-size:clamp(32px,9vw,44px)}}
@media(prefers-reduced-motion:reduce){
  .rise{animation:none}
  *,*::before,*::after{animation-duration:.001ms!important;animation-delay:0ms!important;
    transition-duration:.001ms!important;transition-delay:0ms!important;scroll-behavior:auto!important}
}
</style>
<style id="td-liquid-glass">
/* Noxc · Liquid Glass（根域名单屏页）
   只换材质与绿色主题，保留 原本的衬线标题、等宽小标、细线与单屏布局 */
:root{
  --lg-glass:linear-gradient(152deg,rgba(255,255,255,.78) 0%,rgba(255,255,255,.50) 58%,rgba(240,248,242,.46) 100%);
  --lg-soft:linear-gradient(152deg,rgba(255,255,255,.64),rgba(255,255,255,.36));
  --lg-stroke:rgba(255,255,255,.90);
  --lg-blur:blur(30px) saturate(180%);
  --lg-sh:0 24px 60px rgba(10,27,51,.12),0 4px 14px rgba(10,27,51,.06),inset 0 1px 0 rgba(255,255,255,.9);
  --lg-sh-sm:0 10px 26px rgba(10,27,51,.08),inset 0 1px 0 rgba(255,255,255,.8);
  --lg-hair:rgba(27,36,48,.12);
}
@media(prefers-color-scheme:dark){
  :root{
    --lg-glass:linear-gradient(152deg,rgba(10,27,51,.78),rgba(10,27,51,.60) 60%,rgba(10,27,51,.64));
    --lg-soft:linear-gradient(152deg,rgba(10,27,51,.64),rgba(10,27,51,.42));
    --lg-stroke:rgba(214,231,255,.16);
    --lg-sh:0 24px 60px rgba(0,0,0,.48),0 4px 14px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.10);
    --lg-sh-sm:0 10px 26px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.08);
    --lg-hair:rgba(214,231,255,.14);
  }
}
body{
  background-image:
    radial-gradient(1000px 620px at 6% -12%,rgba(91,147,255,.30),transparent 64%),
    radial-gradient(900px 620px at 102% 4%,rgba(214,231,255,.34),transparent 62%),
    radial-gradient(1100px 780px at 76% 112%,rgba(91,147,255,.24),transparent 66%),
    linear-gradient(158deg,#fafcf8 0%,#f2f7f0 56%,#edf4ec 100%);
}
@media(prefers-color-scheme:dark){
  body{background-image:
    radial-gradient(1000px 620px at 6% -12%,rgba(27,36,48,.32),transparent 64%),
    radial-gradient(900px 620px at 102% 4%,rgba(10,27,51,.30),transparent 62%),
    radial-gradient(1100px 780px at 76% 112%,rgba(10,27,51,.26),transparent 66%),
    linear-gradient(158deg,#0a1b33 0%,#0c1410 56%,#0a120e 100%);}
}
.head,.foot{border-color:var(--lg-hair)}
.lang,.pill{
  background:var(--lg-soft);border:1px solid var(--lg-stroke);
  backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);
  box-shadow:var(--lg-sh-sm);
}
.pill.live{border-color:rgba(27,36,48,.40)}
.checker{
  background:var(--lg-glass);border:1px solid var(--lg-stroke);
  border-radius:10px;box-shadow:var(--lg-sh);
  backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);
}
.checker .field{border-bottom-color:var(--lg-hair)}
.suffix{border-left-color:var(--lg-hair)}
.checker button.check{
  background:linear-gradient(150deg,#1b2430,#1b2430);
  color:#fff;border-radius:10px;
  box-shadow:0 12px 26px rgba(27,36,48,.24),inset 0 1px 0 rgba(255,255,255,.30);
}
.metrics{
  background:var(--lg-glass);border:1px solid var(--lg-stroke);
  border-radius:10px;box-shadow:var(--lg-sh);overflow:hidden;
  backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);
}
.metric{border-right-color:var(--lg-hair)}
.field input,.suffix select{background:transparent}
</style>
<style id="td-reverie">
${reverieRootCss}
</style>
<style id="td-tech">
${techRootCss}
</style>
<style id="td-liquid-glass-buttons">
${liquidGlassCss}
</style>
${ANNOUNCEMENT_CSS}
</head>
<body>
${ANNOUNCEMENT_BODY}
<div class="stage">
  <header class="head rise" style="--d:.02s">
    <a class="brand" id="brandLink" href="#"><i></i>Noxc</a>
    <nav class="nav">
      <a data-go="/whois" data-i18n="navWhois">WHOIS Lookup</a>
      <a data-go="/showcase" data-i18n="navShowcase">User Showcase</a>
      <a data-go="/terms" data-i18n="navTos">Terms of Service</a>
      <a data-go="/report" data-i18n="navReport">Report Abuse</a>
      <a data-go="/dashboard" data-i18n="navConsole">Console</a>
    </nav>
    <div class="lang" role="group" aria-label="Language">
      <button type="button" data-lang="en" class="on">EN</button>
      <button type="button" data-lang="zh">中</button>
    </div>
  </header>

  <main class="hero">
    <div class="eyebrow rise" style="--d:.06s" data-i18n="eyebrow">FREE PUBLIC SUBDOMAIN · GLOBAL ANYCAST</div>
    <h1 class="rise" style="--d:.1s"><span data-i18n="h1a">A domain</span> <em data-i18n="h1b">to begin with</em></h1>
    <p class="sub rise" style="--d:.14s" data-i18n="sub">Check a prefix, pick a root domain, and put your service online in minutes — free of charge.</p>

    <form class="checker rise" style="--d:.18s" id="checker">
      <div class="field">
        <label for="prefix">PREFIX</label>
        <input id="prefix" type="text" maxlength="63" autocomplete="off" spellcheck="false" placeholder="your-name" data-i18n-ph="prefixPh">
      </div>
      <div class="suffix">
        <select id="root" aria-label="Root domain">
          <option value="meoy.top">.meoy.top</option>
          <option value="v-1.top">.v-1.top</option>
        </select>
      </div>
      <button class="check" type="submit" data-i18n="checkBtn">Check availability →</button>
    </form>

    <div class="status rise" style="--d:.22s">
      <span class="pill"><span data-i18n="rootLabel">Current public domain</span> <b id="curRoot">meoy.top</b></span>
      <span class="pill live"><span class="dot"></span><span data-i18n="liveLabel">Open for registration</span></span>
      <span class="pill" id="rootNote" data-i18n="rootNote">AI auto-review · unlimited DNS records</span>
    </div>

    <div class="metrics rise" style="--d:.26s">
      <div class="metric"><small>01 / DNS</small><b data-i18n="m1">12 record types</b></div>
      <div class="metric"><small>02 / NETWORK</small><b data-i18n="m2">Global Anycast</b></div>
      <div class="metric"><small>03 / PRICE</small><b data-i18n="m3">Free, forever</b></div>
    </div>

    <div class="legal rise" style="--d:.3s">
      <span data-i18n="legal">DNS resolution only. Owners are solely responsible for their content.</span>
      <a id="reportLink" href="#"><span data-i18n="legalReport">Report abuse</span></a>
      <a id="abuseMail" href="#"><span data-i18n="legalMail">abuse@meoy.top</span></a>
      <a data-go="/terms" href="#"><span data-i18n="legalTos">Terms</span></a>
      <a href="https://docs.noxc.uk" target="_blank" rel="noopener noreferrer"><span data-i18n="legalDocs">Service Docs</span></a>
      <a data-go="/register" href="#"><span data-i18n="legalReg">Register →</span></a>
    </div>
  </main>

  <footer class="foot rise" style="--d:.34s">
    <span>© <span id="yr">2026</span> Noxc</span>
    <a id="siteLink" href="#">nic.299282.xyz</a>
    <span id="icpSlot" class="icp-slot"></span>
    <span id="contactSlot" class="contact-slot"></span>
  </footer>
</div>

<script>
${ANNOUNCEMENT_JS}
/* ── 部署配置：只改这两行 ── */
var PANEL = "https://nic.299282.xyz";   /* 官网 / 控制台地址，不带结尾斜杠 */
var ABUSE_EMAIL = "abuse@v-1.top";     /* 举报邮箱，改成你能收信的地址 */
var ROOT = "v-1.top";                  /* 本页对应的根域名 */
/* 跨域拉不到官网 /api/config 时的兜底清单；新增根域名时请同步加进来 */
var KNOWN_ROOTS = ["meoy.top", "v-1.top"];

var DICT = {
  en: {
    navWhois:"WHOIS Lookup",navShowcase:"User Showcase",navTos:"Terms of Service",navReport:"Report Abuse",navConsole:"Console",
    eyebrow:"FREE PUBLIC SUBDOMAIN · GLOBAL ANYCAST",
    h1a:"A domain",h1b:"to begin with",
    sub:"Check a prefix, pick a root domain, and put your service online in minutes — free of charge.",
    prefixPh:"your-name",checkBtn:"Check availability →",
    rootLabel:"Current public domain",liveLabel:"Open for registration",
    rootNote:"AI auto-review · unlimited DNS records",
    m1:"12 record types",m2:"Global Anycast",m3:"Free, forever",
    legal:"DNS resolution only. Owners are solely responsible for their content.",
    legalReport:"Report abuse",legalMail:"abuse@" + ROOT,legalTos:"Terms",legalDocs:"Service Docs",legalReg:"Register →"
  },
  zh: {
    navWhois:"WHOIS 查询",navShowcase:"用户案例",navTos:"服务条款",navReport:"举报滥用",navConsole:"控制台",
    eyebrow:"免费公共子域名 · 全球 ANYCAST 解析",
    h1a:"属于你的",h1b:"专属子域名",
    sub:"输入前缀、选好根域名，几分钟就能把服务挂上线 —— 完全免费。",
    prefixPh:"输入前缀",checkBtn:"查询可用性 →",
    rootLabel:"当前公共域名",liveLabel:"开放注册中",
    rootNote:"AI 自动审核 · DNS 记录数不限",
    m1:"12 种记录类型",m2:"全球 Anycast",m3:"永久免费",
    legal:"本站仅提供 DNS 解析，各子域名的内容与用途由所有者独立负责。",
    legalReport:"举报滥用",legalMail:"abuse@" + ROOT,legalTos:"服务条款",legalDocs:"服务文档",legalReg:"免费注册 →"
  }
};

function fillLinks(){
  document.getElementById("brandLink").href = PANEL + "/";
  document.getElementById("siteLink").href = PANEL + "/";
  document.querySelectorAll("[data-go]").forEach(function(a){
    a.href = PANEL + a.getAttribute("data-go");
  });
  document.getElementById("reportLink").href = PANEL + "/report";
  document.getElementById("abuseMail").href = "mailto:" + ABUSE_EMAIL;
  document.getElementById("yr").textContent = new Date().getFullYear();
  document.getElementById("curRoot").textContent = ROOT;
  document.getElementById("root").value = ROOT;
  document.title = ROOT + " · Noxc";
}

function apply(lang){
  var d = DICT[lang] || DICT.en;
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach(function(el){
    var v = d[el.getAttribute("data-i18n")]; if (v) el.textContent = v;
  });
  var ph = document.querySelector("[data-i18n-ph]");
  if (ph) ph.placeholder = d.prefixPh;
  document.querySelectorAll("[data-lang]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-lang") === lang);
  });
  try { localStorage.setItem("td_root_lang", lang); } catch(e){}
}

/* 查询框：点提交立即跳站内 WHOIS（过渡层已移除，不再延后 300ms） */
document.getElementById("checker").addEventListener("submit", function(e){
  e.preventDefault();
  var label = document.getElementById("prefix").value.trim().replace(/^https?:\/\//i,"").replace(/\..*$/,"");
  var root = document.getElementById("root").value;
  if (!label) { document.getElementById("prefix").focus(); return; }
  /* 本页后缀被暂停时自动切到主推域名，不带一个不能申请的后缀去 WHOIS */
  if (window.__NOXC_ROOT_PAUSED__) {
    var alt = window.__NOXC_PRIMARY_ROOT__;
    if (!alt) return;
    root = alt;
  }
  location.href = PANEL.replace(/\/$/,"") + "/whois?name=" + encodeURIComponent(label + "." + root) + "&root=" + encodeURIComponent(root);
}, true);

/* 根域名下拉：优先从控制台 /api/config 拉取全部生效后缀，
   跨域被拦或接口不可用时回落到内置的两个，保证静态页永远可用。 */
function loadRoots(){
  var sel = document.getElementById("root");
  /* 服务端清单优先（会反映后台「移除根域名」）；
     只有跨域被拦或接口不可用，才退回 KNOWN_ROOTS，保证静态页永远可选 */
  var fallback = (typeof KNOWN_ROOTS !== "undefined" && KNOWN_ROOTS.length)
    ? KNOWN_ROOTS.slice() : [ROOT];
  function fill(list){
    list = (list && list.length) ? list.slice() : fallback.slice();
    if (list.indexOf(ROOT) < 0) list.unshift(ROOT);
    /* 被暂停申请的根域名不进下拉：不能被点击，也不会显示在列表里。 */
    var paused = window.__NOXC_PAUSED_ROOTS__ || [];
    var seen = {}, out = [];
    list.forEach(function(d){
      d = String(d).trim().toLowerCase().replace(/^\.+|\.+$/g,"");
      if (d && !seen[d] && paused.indexOf(d) < 0) { seen[d] = 1; out.push(d); }
    });
    sel.innerHTML = out.map(function(d){ return '<option value="'+d+'">.'+d+'</option>'; }).join("");
    /* 当前落地页后缀被暂停时自动落到主推域名（noxc.uk 优先），
       不让用户停在一个已经不能申请的后缀上。 */
    var primary = out.indexOf("noxc.uk") >= 0 ? "noxc.uk" : (out[0] || "");
    sel.value = out.indexOf(ROOT) >= 0 ? ROOT : (primary || ROOT);
  }
  fill(fallback);
  try {
    fetch(PANEL.replace(/\/$/,"") + "/api/config", { headers: { "Accept": "application/json" } })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){
        var d = j || {};
        var list = Array.isArray(d.rootDomains) && d.rootDomains.length
          ? d.rootDomains
          : (Array.isArray(d.roots) && d.roots.length ? d.roots
            : (d.rootDomain ? [d.rootDomain] : []));
        /* 按后缀暂停申请：先存名单再重绘下拉，保证 fill() 直接过滤掉它们。
           名单与 /api/config、注册页、首页同源。 */
        var pausedList = Array.isArray(d.pausedRoots)
          ? d.pausedRoots.map(function(x){ return String(x).trim().toLowerCase().replace(/\.+$/,''); })
          : [];
        window.__NOXC_PAUSED_ROOTS__ = pausedList;
        window.__NOXC_PRIMARY_ROOT__ = (function(){
          var open = (Array.isArray(d.rootDomains) ? d.rootDomains : [])
            .map(function(x){ return String(x).trim().toLowerCase().replace(/^\.+|\.+$/g,""); })
            .filter(function(x){ return x && pausedList.indexOf(x) < 0; });
          return open.indexOf("noxc.uk") >= 0 ? "noxc.uk" : (open[0] || "");
        })();
        /* 服务端确实给了清单才覆盖；空清单不覆盖，避免「有些域名没加载出来」 */
        if (list.length) fill(list);
        /* 按后缀暂停申请：当前落地页根域名被暂停时，注册入口直接禁用。
           所有入口最终都落到 /register，那里还有按钮硬锁；这里提前一步，
           不让用户白点一次。 */
        var rootPaused = !!d.applyPaused || pausedList.indexOf(String(ROOT).trim().toLowerCase()) >= 0;
        window.__NOXC_ROOT_PAUSED__ = rootPaused;
        document.querySelectorAll('[data-go="/register"]').forEach(function(a){
          a.style.pointerEvents = rootPaused ? 'none' : '';
          a.style.opacity = rootPaused ? '.5' : '';
          if (rootPaused) a.setAttribute('aria-disabled','true');
          else a.removeAttribute('aria-disabled');
        });
        /* 站点公告：与后缀清单共用同一次请求，不新增往返 */
        renderAnnouncement(d);
        /* 页脚备案号：后台「站点设置」可覆盖；管理员清空则隐藏。
           接口没给这个字段（跨域失败 / 旧后端）时保留首屏默认值 */
        var icp = document.getElementById("icpSlot");
        if (icp && typeof d.footerIcpHtml === "string") {
          var fh = d.footerIcpHtml;
          icp.innerHTML = fh;
          icp.style.display = fh ? "inline-flex" : "none";
        }
        /* 页脚联系方式：后台可覆盖；管理员清空则隐藏。接口没给该字段时保留首屏默认值 */
        var contact = document.getElementById("contactSlot");
        if (contact && typeof d.footerContactHtml === "string") {
          var ch = d.footerContactHtml;
          contact.innerHTML = ch;
          contact.style.display = ch ? "inline-flex" : "none";
        }
      })
      .catch(function(){});
  } catch(e){}
}

fillLinks();
/* 首屏先渲染默认备案号：跨域接口慢或不可用时，审核方打开页面就能看到 */
var DEFAULT_ICP_HTML = '<a href="https://icp.gov.moe/?keyword=20269429" target="_blank" rel="noopener noreferrer" data-no-i18n>萌ICP备20269429号</a>';
var DEFAULT_CONTACT_HTML = '<a href="https://t.me/+cTDEQy_0HqcxZDVl" target="_blank" rel="noopener noreferrer" data-no-i18n>Telegram</a>';
(function(){
  var el = document.getElementById("icpSlot");
  if (el) { el.innerHTML = DEFAULT_ICP_HTML; el.style.display = "inline-flex"; }
  var ct = document.getElementById("contactSlot");
  if (ct) { ct.innerHTML = DEFAULT_CONTACT_HTML; ct.style.display = "inline-flex"; }
})();
loadRoots();
var saved = "en";
try { saved = localStorage.getItem("td_root_lang") || "en"; } catch(e){}
apply(DICT[saved] ? saved : "en");
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){ apply(b.getAttribute("data-lang")); });
});
</script>

<!-- 切页过渡（Miku 遮罩 / 气泡 / 300ms 延后跳转）已移除：点链接立即跳，不再预热素材。 -->
${CLOUD_INLINE_SCRIPT}
</body>
</html>
`;
