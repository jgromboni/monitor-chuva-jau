# Monitoramento de Chuva e Riscos de Alagamento · Jaú

Portal gratuito que mostra em tempo real a chuva, o nível do Rio Jaú e o risco de alagamento em Jaú (SP).

- **Pluviômetros e régua do rio:** Cemaden (dados abertos do PED), coletados a cada 10 min por GitHub Actions.
- **Câmera do rio:** fotos públicas da estação hidrológica do Cemaden, uma a cada 30 min.
- **Régua e pluviômetros da SP Águas:** API pública do portal Chuva Agora (SIBH). A régua 5D-029 fica ~1,7 km rio acima e é convertida para a escala da régua do Cemaden; ela cobre as horas em que o Cemaden atrasa o envio.
- **Previsão e chuva na bacia:** Open-Meteo, em 7 pontos da bacia a montante.
- **Radar:** IPMet/Unesp (Bauru), via RainViewer.
- **Relevo e drenagem:** Copernicus DEM 30 m, com o Rio Jaú (OpenStreetMap/Overture) gravado no relevo.
- **Endereços:** CNEFE 2022 (IBGE). **Ruas e construções:** Overture Maps / OpenStreetMap.

O nível do rio nas próximas 2 h e a estimativa quando a régua está sem leitura vêm de um modelo treinado com o histórico da régua (2014–2026). São indicativos e não substituem os avisos da Defesa Civil.

Desenvolvido por João Felipe Gromboni.
