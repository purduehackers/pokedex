// Purdue Hackers ID (https://id.purduehackers.com)
//
// 1. Create an application on the ID dashboard.
// 2. Allow scopes: openid, profile, email.
// 3. Register this redirect URL (the origin you actually open):
//    http://localhost:4173/auth/callback
// 4. Paste the client id below. It is a public id; the token exchange
//    happens on this server with PKCE, so there is no client secret here.

export const config = {
  clientId: "",
  port: 4173,
};
