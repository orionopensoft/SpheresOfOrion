import 'bootstrap/dist/css/bootstrap.min.css'
import heroImg from './assets/hero.png'
import javascriptLogo from './assets/javascript.svg'
import viteLogo from './assets/vite.svg'
import { setupCounter } from './counter.js'

document.querySelector('#app').innerHTML = `
<main class="container py-5">
<section id="center" class="text-center mb-5">
  <div class="d-flex justify-content-center align-items-center gap-3 mb-3">
    <img src="${heroImg}" alt="" width="170" height="179">
    <img src="${javascriptLogo}" width="32" alt="JavaScript logo"/>
    <img src="${viteLogo}" width="32" alt="Vite logo" />
  </div>
  <div>
    <h1>Get started</h1>
    <p>Edit <code>src/main.js</code> and save to test <code>HMR</code></p>
  </div>
  <button id="counter" type="button" class="btn btn-primary"></button>
</section>

<section id="next-steps" class="row g-4">
  <div id="docs" class="col-md-6">
    <svg width="32" height="32" class="mb-2" role="presentation" aria-hidden="true"><use href="/icons.svg#documentation-icon"></use></svg>
    <h2>Documentation</h2>
    <p>Your questions, answered</p>
    <ul class="list-unstyled d-grid gap-2">
      <li>
        <a href="https://vite.dev/" target="_blank">
          <img width="18" height="18" class="me-2" src="${viteLogo}" alt="" />
          Explore Vite
        </a>
      </li>
      <li>
        <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank">
          <img width="18" height="18" class="me-2" src="${javascriptLogo}" alt="">
          Learn more
        </a>
      </li>
    </ul>
  </div>
  <div id="social" class="col-md-6">
    <svg width="32" height="32" class="mb-2" role="presentation" aria-hidden="true"><use href="/icons.svg#social-icon"></use></svg>
    <h2>Connect with us</h2>
    <p>Join the Vite community</p>
    <ul class="list-unstyled d-grid gap-2">
      <li><a href="https://github.com/vitejs/vite" target="_blank"><svg width="18" height="18" class="me-2" role="presentation" aria-hidden="true"><use href="/icons.svg#github-icon"></use></svg>GitHub</a></li>
      <li><a href="https://chat.vite.dev/" target="_blank"><svg width="18" height="18" class="me-2" role="presentation" aria-hidden="true"><use href="/icons.svg#discord-icon"></use></svg>Discord</a></li>
      <li><a href="https://x.com/vite_js" target="_blank"><svg width="18" height="18" class="me-2" role="presentation" aria-hidden="true"><use href="/icons.svg#x-icon"></use></svg>X.com</a></li>
      <li><a href="https://bsky.app/profile/vite.dev" target="_blank"><svg width="18" height="18" class="me-2" role="presentation" aria-hidden="true"><use href="/icons.svg#bluesky-icon"></use></svg>Bluesky</a></li>
    </ul>
  </div>
</section>

</main>
`

setupCounter(document.querySelector('#counter'))
