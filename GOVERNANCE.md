# Governance / Gouvernance

This document describes how MapleSpike makes decisions today, at its
current small scale. It is a description of practice, not a corporate
charter, and it should be revised when the practice changes rather than
left to describe an organisation that no longer exists.

Ce document décrit comment MapleSpike prend ses décisions aujourd'hui, à
sa petite échelle actuelle. C'est une description de la pratique, pas une
charte d'entreprise, et il doit être révisé lorsque la pratique change
plutôt que de décrire une organisation qui n'existe plus.

## Roles / Rôles

- **Maintainers** hold write access, review and merge pull requests, triage
  issues, and are accountable for the status claims their repositories
  make. Maintainers are named per repository in `CODEOWNERS`.
- **Contributors** propose changes through issues and pull requests. No
  formal membership is required to contribute.
- **Users** report bugs, ask questions, and tell us where the documentation
  fails them. That feedback shapes priorities even when it does not come
  with code.

- **Les personnes responsables** ont accès en écriture, révisent et
  fusionnent les demandes de tirage, trient les tickets et répondent des
  affirmations d'état de leurs dépôts. Elles sont nommées par dépôt dans
  `CODEOWNERS`.
- **Les personnes contributrices** proposent des changements par tickets et
  demandes de tirage. Aucune adhésion formelle n'est requise.
- **Les utilisatrices et utilisateurs** signalent des bogues, posent des
  questions et disent où la documentation les laisse tomber.

## Decision making / Prise de décision

- Routine changes: a maintainer reviews and merges. Lazy consensus applies:
  if a proposal is posted in an issue or pull request and no maintainer
  objects with reasons, it may proceed.
- Behaviour-changing, interface-changing, or scope-changing proposals:
  discuss in an issue first, record the decision and its reasons in that
  thread, then implement.
- Security, legal posture, licensing, data-collection, and public-claim
  changes are never routine. They need explicit maintainer agreement, and
  legal questions need qualified advice rather than maintainer opinion.
- Disagreement is resolved by evidence and by the project's stated
  principles first. If maintainers still disagree, the maintainer
  accountable for that repository decides, states the reasons in public
  where the topic allows, and the decision can be revisited with new
  evidence.

- Changements routiniers : une personne responsable révise et fusionne. Le
  consensus paresseux s'applique : si une proposition est publiée et
  qu'aucune personne responsable ne s'y oppose avec des raisons, elle peut
  avancer.
- Propositions qui changent le comportement, l'interface ou la portée :
  discussion dans un ticket d'abord, décision et raisons consignées dans ce
  fil, puis mise en oeuvre.
- Les changements touchant la sécurité, la posture juridique, les licences,
  la collecte de données et les affirmations publiques ne sont jamais
  routiniers. Ils exigent l'accord explicite des personnes responsables, et
  les questions juridiques exigent un avis qualifié.
- Les désaccords se règlent d'abord par les preuves et les principes
  énoncés du projet. S'il reste un désaccord, la personne responsable du
  dépôt décide, énonce ses raisons publiquement lorsque le sujet le permet,
  et la décision peut être revue avec de nouvelles preuves.

## Status labels and public claims / Étiquettes d'état et affirmations publiques

Every public repository states one status label in its README: design,
prototype, beta, or stable, as defined in the organisation profile README.
Promoting a label is a maintainer decision based on evidence (tests,
usage, review), not on enthusiasm or on a launch date. Downgrading a label
when evidence goes the other way is normal and is not a failure to hide.

Nothing that is design or prototype is sold, priced, or described as
built. Numbers in public text are measured and dated, or they are removed.

Chaque dépôt public indique une étiquette d'état dans son README :
conception, prototype, bêta ou stable, comme défini dans le README du
profil de l'organisation. Promouvoir une étiquette est une décision fondée
sur des preuves (tests, usage, révision), pas sur l'enthousiasme ni sur une
date de lancement. Rétrograder une étiquette lorsque les preuves vont dans
l'autre sens est normal.

Rien qui est en conception ou en prototype n'est vendu, tarifé ou décrit
comme construit. Les chiffres dans le texte public sont mesurés et datés,
ou ils sont retirés.

## Adding and removing maintainers / Ajouter et retirer des personnes responsables

- A contributor who has done sustained, reviewed work in a repository may
  be invited to maintain it. The invitation, and the scope of access, are
  recorded in an issue or pull request in that repository.
- Access is least-privilege: write access to the repositories a person
  maintains, not blanket organisation ownership by default.
- A maintainer may step down at any time by saying so; access is removed
  and thanks are recorded.
- A maintainer who violates the code of conduct, merges around required
  checks, or misrepresents project status may be removed by agreement of
  the other maintainers. If there is only one maintainer, that limit is
  stated honestly here rather than papered over: the project then depends
  on that person's good faith and on public scrutiny of the record.

- Une personne contributrice ayant fait un travail soutenu et révisé dans un
  dépôt peut être invitée à le maintenir. L'invitation et la portée de
  l'accès sont consignées dans un ticket ou une demande de ce dépôt.
- L'accès suit le moindre privilège : accès en écriture aux dépôts
  maintenus, pas la propriété générale de l'organisation par défaut.
- Une personne responsable peut se retirer en tout temps en le disant;
  l'accès est retiré et les remerciements sont consignés.
- Une personne responsable qui viole le code de conduite, fusionne en
  contournant les vérifications requises ou présente faussement l'état du
  projet peut être retirée par accord des autres personnes responsables.
  S'il n'y a qu'une seule personne responsable, cette limite est dite
  honnêtement ici plutôt que cachée.

## Money, names, and marks / Argent, noms et marques

- This governance document creates no financial commitment, support
  obligation, or service-level agreement for anyone.
- The MapleSpike name and any project names identify the origin of the
  software. Forks are welcome under each repository's licence; a fork
  should use its own name in a way that does not imply endorsement by
  MapleSpike.
- Sponsorship or funding, if it ever exists, will be disclosed in the
  affected repository, including any conditions attached.

- Ce document de gouvernance ne crée aucun engagement financier, aucune
  obligation de soutien et aucune entente de niveau de service pour
  quiconque.
- Le nom MapleSpike et les noms de projets identifient l'origine du
  logiciel. Les bifurcations sont bienvenues sous la licence de chaque
  dépôt; une bifurcation doit utiliser son propre nom sans laisser entendre
  un appui de MapleSpike.
- Le parrainage ou le financement, s'il existe un jour, sera divulgué dans
  le dépôt touché, y compris ses conditions.

## Changing this document / Modifier ce document

Changes to governance go through a pull request against this file, with
the reasons stated, and take effect when merged. Silent edits to the rules
are themselves a governance failure.

Les changements à la gouvernance passent par une demande de tirage contre
ce fichier, avec les raisons énoncées, et prennent effet à la fusion. Les
modifications silencieuses des règles sont elles-mêmes un échec de
gouvernance.
