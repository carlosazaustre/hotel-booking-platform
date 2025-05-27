# Node.js Security Best Practices

## [What is Node.js?](https://snyk.io/articles/nodejs-security-best-practice/#what-is)

Node.js is an open source, cross-platform web application development platform. It is a JavaScript runtime, built on Chrome’s V8 engine, that enables developers to quickly and easily build scalable web applications.

## [What is Node.js security?](https://snyk.io/articles/nodejs-security-best-practice/#security)

Node.js itself is a secure platform — but many third-party open source packages in the ecosystem may not be. These packages are used through Node Package Manager (NPM) and are susceptible to many different types of vulnerabilities and other [Node.js licensing and security risks](https://snyk.io/learn/node-js-licensing-and-security-risks/). Some Node.js code bases have thousands of these packages, opening up the housed applications to a lot of risks.

### Why should you secure Node.js?

NPM (which is usually used with the Node.js runtime) is one of the largest open source package ecosystems. Open source technologies can be of major concern when it comes to cybersecurity. In fact, [Snyk’s State of Open Source Security report](https://snyk.io/reports/open-source-security/) shows that the average project has 49 vulnerabilities spanning 79 direct dependencies. In addition, a developer on GitHub ran a security experiment where they were able to [gain access to 14% of NPM packages](https://github.com/ChALkeR/notes/blob/master/Gathering-weak-npm-credentials.md), with another 54% potentially reachable through dependency chains.

This demonstrates that Node.js is not secure enough for developers to close the book on potential exposure to hackers. In addition to these [ten NPM security best practices](https://snyk.io/blog/ten-npm-security-best-practices/), we recommend the additional practices outlined below to ensure the security of applications built on Node.js.

## [Top 10 best practices to keep Node.js secure](https://snyk.io/articles/nodejs-security-best-practice/#best)

To combat the most common Node.js risks, you need to put some important best practices in place. Here are the ten most valuable best practices that can help you avoid [common security pitfalls in Node.js](https://snyk.io/blog/javascript-and-nodejs-security-the-common-pitfalls/).

1. [Logging & monitoring](https://snyk.io/articles/nodejs-security-best-practice/#1)
2. [Strong authentication policies](https://snyk.io/articles/nodejs-security-best-practice/#2)
3. [Avoid blocking event loop](https://snyk.io/articles/nodejs-security-best-practice/#3)
4. [Safe error handling](https://snyk.io/articles/nodejs-security-best-practice/#4)
5. [Don't send unnecessary information](https://snyk.io/articles/nodejs-security-best-practice/#5)
6. [Limit request sizes](https://snyk.io/articles/nodejs-security-best-practice/#6)
7. [Validate user inputs](https://snyk.io/articles/nodejs-security-best-practice/#7)
8. [Ensure secure deserialization](https://snyk.io/articles/nodejs-security-best-practice/#8)
9. [Security linters & SAST tools](https://snyk.io/articles/nodejs-security-best-practice/#9)
10. [Run as non-root user](https://snyk.io/articles/nodejs-security-best-practice/#10)

### [1. Setup logging and monitoring](https://snyk.io/articles/nodejs-security-best-practice/#1)

Logging and monitoring are incredibly important for consistent security in Node.js. Monitoring your logs gives you insight into what is happening in your application so you can investigate anything suspicious. A few levels that are important to log include info, error, warn, and debug. To cut down on manual effort, you can leverage modules like [Bunyan](https://snyk.io/advisor/npm-package/bunyan) and [toobusy-js](https://snyk.io/advisor/npm-package/toobusy-js) to automate logging and monitoring.

### [2. Ensure you have strong authentication policies in place](https://snyk.io/articles/nodejs-security-best-practice/#2)

You may have noticed that several of the potential attacks identified above involve a malicious actor bypassing or exploiting user authentication. Having strong authentication policies in place is an important safeguard against these attackers. Here are a few authentication guidelines:

- Require multi-factor authentication (MFA) and single sign-on (SSO)
- Use the Scrypt or [Bcrypt](https://www.npmjs.com/package/bcrypt) libraries over the Node.js crypto library
- Implement consistent session-handling policies
- Require strong user passwords
- Restrict the number of failed login attempts

### [3. Avoid blocking the event loop](https://snyk.io/articles/nodejs-security-best-practice/#3)

When it comes to your event loop and worker pool threads, executing heavy activity on either one can halt response requests from other clients — and negatively affect your throughput. [Here are some ways](https://nodejs.org/en/docs/guides/dont-block-the-event-loop/) to ensure your threads stay open:

- Ensure your JavaScript callbacks execute quickly.
- Reduce the complexity of your callbacks by keeping the number of steps consistent, regardless of the argument. This will give every client in the queue a fair shot.
- If you have a complex task, bound the input and reject lengthy inputs. Bound inputs will only execute against the timeframe of your worst-case input, ensuring that the thread won’t block (of course, you must first make sure your worst-case input time frame is short enough to avoid blocking the thread).
- Avoid using synchronous APIs from the encryption, compression, file system, or child process modules. They have extensive completion times and can block your event loop.

### [4. Safe error handling](https://snyk.io/articles/nodejs-security-best-practice/#4)

A lot of application performance and security issues can be mitigated by prepping code to handle errors. Here are some best practices to keep your programs bug-free:

- Instead of managing asynchronous errors with callbacks, use a reputable promise library or async-await.
- Customized or string error handling introduces complexity; simplify errors by using the built-in error object every time.
- Handling errors in middleware can lead to code duplication — error handling logic is best managed in a centralized location.
- Test your error flows regularly so that you know they will not throw out false positives or outright misses.
- Use a process management tool to restart when an unknown error pops up. [Pm2](https://snyk.io/advisor/npm-package/pm2) and [forever](https://snyk.io/advisor/npm-package/forever) are a couple of examples of Node.js process management tools.

### [5. Don’t send unnecessary information](https://snyk.io/articles/nodejs-security-best-practice/#5)

When sending information to the front-end, be sure you’re only sending essential data. While, in theory, you can filter any information you wish from being displayed, attackers can still access hidden data through the back-end. The only way to ensure they can’t access sensitive data is to simply not send it unless absolutely necessary.

### [6. Limit request sizes](https://snyk.io/articles/nodejs-security-best-practice/#6)

The default limit for requests in Node.js is 5MB. To avoid a DDoS attack where a hacker floods your servers, you can further limit the size of the requests Node.js will allow.

Here are two simple ways to accomplish this:

1. Configure the ‘limit’ option in the [body-parser package](https://snyk.io/advisor/npm-package/body-parser) to only accept small payloads.
2. Use reverse proxies or express middleware to set size limits for certain types of content.

### [7. Validate user input](https://snyk.io/articles/nodejs-security-best-practice/#7)

One of the reasons malicious actors can achieve successful XSS attacks is because user input is not being validated. The first thing to do in this scenario is sanitize your user input with an NPM package like [DOMPurify](https://snyk.io/advisor/npm-package/dompurify). From there, use a form validation library like [express-validator](https://snyk.io/advisor/npm-package/express-validator) or [XSS-filters](https://snyk.io/advisor/npm-package/xss-filters). Form validation libraries automate the monotonous task of validating each input in each request. Context-dependent output filters like XSS-filters are developer-friendly and encode the minimal number of characters needed to thwart an XSS attack.

### [8. Ensure secure deserialization](https://snyk.io/articles/nodejs-security-best-practice/#8)

Node.js does not offer advanced forms of object serialization. Because of this, attackers can use serialized objects to transfer payloads. Put integrity and user authentication checks in place and sanitize deserialized data to avoid this situation. On a more granular level, use anti-CSRF tokens, custom request headers, the SameSite flag in cookie sessions, and user interaction-based protection.

### [9. Use security linters and SAST Tools](https://snyk.io/articles/nodejs-security-best-practice/#9)

In order to fix vulnerabilities that could lead to an attack, you must first know where the vulnerabilities are. Using tools like linter plugins and static application security testing (SAST) can automate this process so you don’t miss anything.

Linters like [eslint-plugin-node-security](https://www.npmjs.com/package/eslint-plugin-security) analyze source code to identify and bubble up any insecure practices. SAST tools like [Snyk Code](https://snyk.io/product/snyk-code/) monitor your Node.js code as you write and alert you of any potential vulnerabilities.

Get started in capture the flag

Learn how to solve capture the flag challenges by watching our virtual 101 workshop on demand.





### [10. Run Node.js as a non-root user](https://snyk.io/articles/nodejs-security-best-practice/#10)

This is a good practice to use across the board, but particularly in Node.js, it’s important that you don’t run it as a root user. By running Node.js as a non-root user, you’re limiting the potential attack surface that malicious actors can take advantage of.

This recommendation follows the principle of least privilege — only give users the exact amount of access they need to do their job. Root access should only be granted in [very specific situations](https://github.com/goldbergyoni/nodebestpractices/blob/master/sections/security/non-root-user.md).

## [Snyk contributes to Node.js security](https://snyk.io/articles/nodejs-security-best-practice/#snyk)

Since May of 2021, [Snyk has contributed to the security of the Node.js ecosystem](https://snyk.io/blog/snyk-takes-on-node-js-ecosystem-vulnerability-disclosure-program/) by taking over the Node.js ecosystem vulnerability disclosure program. Snyk’s dedicated team of security analysts and researchers triage Node.js disclosure reports, verify them, and reach out to the maintainers of the reported packages to begin the responsible disclosure process as per Snyk’s [disclosure policy](https://support.snyk.io/hc/en-us/articles/360005933037-Snyk-open-source-packages-disclosure-policy).

In addition, Snyk products enable you to find and fix vulnerabilities in five minutes. Here’s how Snyk improves security in Node.js:

[**Snyk Open Source**](https://snyk.io/product/open-source-security-management/) helps identify and alert developers of vulnerabilities within the dependencies of a Node.js application. This helps ensure that your code is protected from the top security risks we’ve covered today.

[**Snyk Code**](https://snyk.io/product/snyk-code/) is a SAST tool that helps identify and alert developers of vulnerabilities found within their application code.

[**Snyk Container**](https://snyk.io/product/container-vulnerability-management/) helps developers find vulnerabilities in containers and Kubernetes workloads throughout the SDLC.

Note that if you are using Node.js in containers, we have additional [best practices we recommend to containerize Node.js applications with Docker](https://snyk.io/blog/10-best-practices-to-containerize-nodejs-web-applications-with-docker/).

Snyk for JavaScript security

From your first line of code to your last npm dependency, Snyk keeps your JavaScript applications secure right from your IDE, CLI, and Git workflows.

[Book a live demo](https://snyk.io/schedule-a-demo/)[Learn More](https://snyk.io/platform/snyk-javascript-security/)

## [Node.js Security FAQ's](https://snyk.io/articles/nodejs-security-best-practice/#faq)

### Is Node.js secure?

The Node.js platform is inherently secure, but because it uses third-party open source packages through its package management system (npm), it is vulnerable to cyber attacks. Companies must implement the best practices like those outlined in this article to maintain the security of Node.js.

### How can you secure Node.js?

Establishing practices like validating user input, implementing authentication, limiting request sizes, and setting up logging and monitoring are good first steps to securing Node.js. For specific concerns about code injection attacks, here are [five ways to prevent code injection in Node.js](https://snyk.io/blog/5-ways-to-prevent-code-injection-in-javascript-and-node-js/).

### Can Node.js be hacked?

Hackers can breach Node.js applications by flooding production servers, injecting malicious JavaScript, or submitting time-consuming inputs in your programs. The open source nature of NPM also opens up Node.js to vulnerabilities.