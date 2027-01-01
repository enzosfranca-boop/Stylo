SERVIDOR ONLINE DO STYLO 0.3

O site do Stylo funciona sem este servidor, mas nesse caso usa apenas respostas locais simples e memória.
Para respostas livres com um modelo de linguagem, é necessário hospedar este servidor em um serviço HTTPS e configurar uma API compatível.

IMPORTANTE:
- Nunca coloque a chave da API em app.js, index.html ou em qualquer arquivo publicado no GitHub Pages.
- A chave fica como variável de ambiente no serviço que hospeda este servidor.
- APIs podem cobrar por uso. Confira preços e peça ajuda/responsabilidade de um adulto antes de ativar uma conta ou cobrança.
- Não publique o servidor sem limitar CORS ao domínio do seu Stylo e sem proteção contra uso indevido.

Variáveis de ambiente:
OPENAI_API_KEY = sua chave secreta (somente no servidor)
OPENAI_MODEL = nome do modelo disponível na sua conta (ex.: gpt-4o-mini)
OPENAI_BASE_URL = opcional; endereço-base de uma API compatível

Instalação local para teste:
1. Instale Python 3.
2. Na pasta servidor, execute: pip install -r requirements.txt
3. Configure OPENAI_API_KEY no ambiente do computador (não no código).
4. Execute: python server.py

O endereço local para teste será http://127.0.0.1:8000/chat.
Para o site publicado, use o endereço HTTPS público do servidor seguido de /chat.
No Stylo, abra o console do navegador ou use as ferramentas de armazenamento do navegador para definir:
localStorage.setItem("stylo_api_url_v1", "https://SEU-SERVIDOR/chat")

Ainda não há sincronização de memória entre aparelhos/servidor nem um modelo neural offline.
A memória e as conversas desta versão ficam no armazenamento local do navegador/aparelho.
