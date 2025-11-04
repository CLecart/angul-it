import axe from 'axe-core';

describe('Automated accessibility (axe) checks', () => {
  // This test runs axe in the browser context provided by Karma/Chrome.
  it('should have no critical or serious accessibility violations', (done) => {
    // Wait a tick to let Angular render
    setTimeout(() => {
      // Run axe against the application root element only (avoid test-runner chrome elements)
      const scope = document.querySelector('app-root') || document.body;
      // axe.run accepts a callback in the browser
      // Exclude known test-runner elements that can trip rules (jasmine UI)
      const options = {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
        exclude: [['.jasmine-title', '#jasmine-content', '.jasmine-html-reporter', '.jasmine']],
      };
      // @ts-ignore
      axe.run(scope, options, (err: any, results: any) => {
        if (err) {
          done.fail(err);
          return;
        }

        const violations = (results && results.violations) || [];
        // Filter to serious or critical
        let serious = violations.filter(
          (v: any) => v.impact === 'critical' || v.impact === 'serious'
        );
        // Ignore violations coming from the test harness (Jasmine/Karma UI elements)
        serious = serious.filter((v: any) => {
          if (!v.nodes || v.nodes.length === 0) return true;
          const filtered = v.nodes.filter((n: any) => {
            const html = (n.html || '').toString();
            // If the node belongs to the jasmine test runner, ignore it
            if (html.indexOf('jasmine') !== -1 || html.indexOf('jasmine-title') !== -1)
              return false;
            return true;
          });
          return filtered.length > 0;
        });

        // Make an explicit Jasmine expectation so the test runner does not
        // warn about "no expectations". We still call done.fail when
        // violations exist to surface detailed debug output.
        expect(serious.length).toBe(0);

        if (serious.length > 0) {
          // Provide useful debug output
          const msgs = serious
            .map((v: any) => `${v.id} (${v.impact}) - ${v.nodes.length} nodes`)
            .join('\n');
          done.fail(
            'Accessibility violations found:\n' +
              msgs +
              '\nFull JSON: ' +
              JSON.stringify(violations, null, 2)
          );
          return;
        }

        done();
      });
    }, 50);
  }, 20000);
});
