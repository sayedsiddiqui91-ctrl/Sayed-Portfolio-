// The first address of the site. It sends everyone to the new one.
export default {
  fetch(request) {
    const u = new URL(request.url);
    return Response.redirect('https://sayed-siddiqui.pages.dev' + u.pathname + u.search, 301);
  },
};
