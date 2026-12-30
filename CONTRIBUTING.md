# Contributing

Thank you for looking. Things that help, starting with the one that helps most.

## Tell me what happened

You set up a team, or tried one step in a tool or a system that I don't have. [Open a report](https://github.com/PedroMiyasaki/ringroad/issues/new?template=tried-it.yml). It takes three lines: the tool and its version, what you did, what you saw. *"It didn't work"* is as useful as *"it worked"*.

The tools with nothing under **Tried** in [this table](docs/reference/tools.md) need it most.

## Fix a page

A wrong step, a dead link, a sentence that you had to read twice: send a pull request, without asking first.

## Teach it a tool

A tool is one page, and sometimes one file. [Bring your own tool](docs/guides/bring-your-own-tool.md) says how. Open the page with what you tried and on which version, even if that is nothing yet.

## Change how the team works

Open an issue before you write it. The rules in [the idea](docs/ideas/philosophy.md) are few on purpose, and each [decision](docs/decisions/README.md) says what would change it. What convinces me is something that happened: a message that nobody needed, work that was lost, a bot that got something wrong.

## The rules of the house

- **Agents read this, and every line costs them attention.** A new rule needs a failure behind it. A sentence that changes nothing goes out.
- **One idea, one place.** The other pages link to it.
- **Say what was tried.** Code goes into the bridge only for a command that ran, or that the program itself lists.
- **No dependencies** in the bridge. It has to run on the computer of somebody who has only Node.
- **Ana, Acme and coffee.** No real company, customer or path in an example.
- **Plain words.** Short sentences. No word that a person who doesn't write code would have to look up, unless the page is about code.

## Before you send it

```sh
node --test
```

The tests need Node 22 or later and git. They call no model, install nothing, and touch nothing outside a temporary folder. They also check the links, the templates and the versions. If you changed a picture, change `assets/draw.mjs` and run it. The SVG files come out of it.

By contributing, you agree that your work is under the [MIT licence](LICENSE).
