import createCheckout from './create-checkout.mjs';
import verifyPayment from './verify-payment.mjs';

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/create-checkout') return createCheckout(request, env);
    if (pathname === '/api/verify-payment') return verifyPayment(request, env);
    return env.ASSETS.fetch(request);
  }
};
