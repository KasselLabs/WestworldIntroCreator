# Westworld Intro Creator

**Create your own Westworld opening.**

[Access it here!](https://WestworldIntroCreator.KasselLabs.io/#/)

<p align="center">
  <a target="_blank" href="https://WestworldIntroCreator.KasselLabs.io">
    <img src="./src/assets/img/preview2.jpg"/>
  </a>
</p>

> Have you ever seen anything so full of splendor?

## Development and verification

Use the Node version in `.nvmrc` and run `npm ci`.
Copy `.env.dist` to `.env` for local settings. Use test services for development.
Keep local configuration outside Git. The editor uses Parcel 2 and starts
with `npm start`. Set `APPLICATION_MODE=default` for the hosted editor and configure
the queue and checkout origins. Set `INTROS_API_URL` for the opening store.
Use HTTPS for the checkout.

Run `npm run lint:fix` and `npm test` before release. Use `npm run build` for the
public editor or `npm run build-renderer` for renderer mode. Both commands replace
the contents of `dist` and exclude source maps. Keep the outputs separate.

The editor sends only the page type to analytics. Error reports omit opening
text, email addresses, private links and request data. Payment events must
come from the configured checkout frame.

## Contact

[westworld@kassellabs.io](mailto:westworld@kassellabs.io)

The Vercel preview and production build run lint, tests and the public editor build in sequence. A failed step stops publication. The renderer uses its own build command.
