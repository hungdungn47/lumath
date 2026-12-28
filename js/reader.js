// Input readers handed to a module's build(); a failure remembers which box is at fault.
(function () {
  'use strict';

  window.makeReader = function (state) {
    const read = {
      fail(key, message) {
        throw Object.assign(new Error(message), { key });
      },
      endpoint(key) {
        try {
          return Solver.parseEndpoint(state[key]);
        } catch (e) {
          return read.fail(key, e.message);
        }
      },
      linear(key) {
        const e = read.endpoint(key);
        return e.inf ? read.fail(key, I18n.t('err.noInf')) : e;
      },
      number(key) {
        const e = read.linear(key);
        return e.a ? read.fail(key, I18n.t('err.number')) : e.b;
      },
    };
    return read;
  };
})();
