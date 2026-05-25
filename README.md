# Clima Essencial

Aplicacao Angular criada para a atividade individual de consumo de API. O sistema usa a API gratuita da [Open-Meteo](https://open-meteo.com/) para buscar uma cidade, converter o nome em coordenadas e exibir clima atual com uma previsao simples para os proximos dias.

## Funcionalidades

- Rota principal em `/servico`.
- Busca de clima por cidade.
- Sugestoes rapidas de cidades.
- Temperatura atual, sensacao termica, umidade, vento e chuva.
- Previsao resumida dos proximos 5 dias.
- Layout minimalista e responsivo.

## API utilizada

- Site: https://open-meteo.com/
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Nao precisa de chave de API para uso nao comercial.

## Como rodar

```bash
npm install
npm start
```

Depois acesse `http://localhost:4200/servico`.

## Build

```bash
npm run build
```

## Links para envio

- Deploy: coloque aqui o link publicado.
- Repositorio Git: coloque aqui o link do GitHub.
"# APIservice"  
