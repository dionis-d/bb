# Where a view works: places

Every view with a right panel answers the same question: where do its file
search, its new terminals, its Diff tab, its @-mentions and its Open in
editor go, and which machine holds a file it links to. This page is the one
answer bb gives, for threads and for the views that are not threads.

## A place

A place is somewhere bb can search and open a terminal. There are three kinds:

| Kind           | What it is                                                                      | Label                                       | Search                                | Terminal           |
| -------------- | ------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------- | ------------------ |
| Environment    | a bb worktree, an attached folder, or a personal folder, with its extra folders | "Worktree" for a bb worktree, else "Folder" | its main and extra folders            | in its main folder |
| Project folder | the project's own folder on one machine (Settings, project, folders)            | "Folder"                                    | the project's folders on that machine | in that folder     |
| Machine        | a machine on its own                                                            | "Machine"                                   | nothing                               | in its home folder |

Each place has one display name, the same everywhere:

- an environment: its name, else the short branch (`check-beta` for
  `bb/check-beta-env_ru4r99nsjk`), else its folder's name, else its id;
- a project folder: the project's name;
- a machine: the machine's name.

The machine is never part of the name. A menu that lists places on several
machines groups them under a heading for each machine.

## The places of each view

| View                                  | Places                                                                              | Current place                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Thread that runs in an environment    | that environment                                                                    | fixed                                                     |
| Thread that runs in none (bb harness) | the environments it made or attached, then the project's folders, then the machines | picked once for the thread, shared by every surface below |
| New-thread screen                     | what the composer's environment choice names                                        | follows the composer, shown read-only                     |
| Plugin page with a right panel        | the machines                                                                        | picked in the panel                                       |

The first usable place is current until the person picks another: a ready
environment on a connected machine, else the project's folder on a connected
machine (the server's machine first), else a connected machine (the server's
machine first).

## The surfaces that follow the current place

- New tab: file search and Start terminal. The place is shown on one line
  above the search: its label, then its name as the only part you click
  ("Worktree check-beta ⌄"), with a menu when there is more than one place.
  It replaces the machine picker that Start terminal and plugin panels had.
- Diff tab and the git plugin's changed-files line and context card: the
  environment shown is the current place when it is an environment, else the
  first with changes; picking one in the Diff tab's line, or opening one from
  the card, makes it current. Plugins read and set it with
  `experimental_useThreadPlace(threadId)`.
- @-mentions in the composer: an environment searches its folders, a project
  folder searches the project on its machine, a machine searches no files.
- Open in editor and Open folder, for the place itself and for its files.
- Terminals: `bb terminal create --thread <id> --machine <host> --cwd <path>`
  and the SDK's `{ kind: "thread", threadId, hostId, cwd }` open where a
  project folder or machine place does.

## Which machine holds a file

A file is named by an absolute path in a reply, a link, an image or a
preview. The server's `/threads/:id/host-files` route finds its machine in
this order (`resolveThreadFileHostId`):

1. the machine the request names (`?hostId=`);
2. the thread's own environment;
3. an environment the thread links whose folder, or one of its extra
   folders, holds the path;
4. the server's machine.

The app names the machine for a thread that runs in no environment: the
worktree that holds the path, else the current place's machine. So an image
in a reply reads from the machine the person is working on, not always the
server's.
