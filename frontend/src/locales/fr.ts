const fr = {
  buttons: {
    create: 'Créer',
    save: 'Enregistrer',
    edit: 'Modifier',
    delete: 'Supprimer',
    show: 'Voir',
    list: 'Liste',
    cancel: 'Annuler',
    confirm: 'Êtes-vous sûr ?',
    refresh: 'Actualiser',
    logout: 'Se déconnecter',
    share: 'Partager'
  },
  groups: {
    join: 'Rejoindre',
    acceptInvitation: "Accepter l'invitation",
    requestToJoin: 'Demander à rejoindre',
    sendRequest: 'Envoyer la demande',
    requestMessage: 'Un message pour les administrateurs (facultatif)',
    requestSent: 'Demande envoyée',
    cancelRequest: "Annuler votre demande d'adhésion ?",
    cancelRequestOk: 'Annuler la demande',
    keepRequest: 'La garder',
    joined: 'Vous êtes maintenant membre du groupe'
  },
  actions: {
    list: 'Liste',
    create: 'Créer',
    edit: 'Modifier',
    show: 'Voir'
  },
  notifications: {
    success: 'Succès',
    error: 'Erreur ({{statusCode}})',
    createSuccess: 'Créé avec succès',
    createError: 'Erreur lors de la création ({{statusCode}})',
    editSuccess: 'Modifié avec succès',
    editError: 'Erreur lors de la modification ({{statusCode}})',
    deleteSuccess: 'Supprimé avec succès',
    deleteError: 'Erreur lors de la suppression ({{statusCode}})'
  },
  pages: {
    login: {
      choosePodProvider: "Choisissez l'hébergeur de votre porte-données",
      podProvidersNotLoaded: 'Impossible de charger la liste des hébergeurs',
      backToLogin: 'Retour à la connexion'
    },
    error: {
      404: "La page que vous cherchez n'existe pas.",
      backHome: "Retour à l'accueil"
    }
  },
  app: {
    resources: {
      circles: 'Cercles',
      events: 'Agenda',
      tasks: 'Tâches',
      documents: 'Documents',
      members: 'Membres'
    },
    common: {
      circle: 'Cercle',
      noCircle: 'Aucun cercle',
      allCircles: 'Tous les cercles',
      search: 'Rechercher',
      name: 'Nom',
      title: 'Titre',
      description: 'Description',
      createdAt: 'Créé le',
      author: 'Auteur',
      new: 'Nouveau',
      seeAll: 'Voir tout',
      webPage: 'Page web',
      webPageHelp: 'Lien vers une page externe (pad, cloud, forum...)',
      invalidUrl: 'Adresse invalide',
      open: 'Ouvrir',
      write: 'Écrire',
      preview: 'Aperçu',
      nothingToPreview: 'Rien à afficher',
      login: 'Se connecter',
      logout: 'Se déconnecter'
    },
    layout: {
      settings: 'Paramètres',
      leaveGroup: 'Quitter le groupe',
      leaveGroupConfirm: 'Quitter le groupe ?',
      leaveGroupContent: "Vous n'aurez plus accès aux données réservées à ses membres.",
      leave: 'Quitter',
      permissions: 'Permissions',
      noAccessibleData:
        "Aucune donnée ne vous est encore accessible. Demandez à un admin de l'organisation de vous en donner l'accès."
    },
    access: {
      login: "Connectez-vous pour accéder à l'application.",
      canJoin: "Cette application est réservée aux membres de l'organisation, que vous pouvez rejoindre librement.",
      canRequest:
        "Cette application est réservée aux membres de l'organisation. Vous pouvez demander à la rejoindre : un admin validera votre demande.",
      requested:
        "Votre demande d'adhésion a été envoyée. Vous aurez accès à l'application dès qu'un admin l'aura acceptée.",
      invited: "Vous êtes invité à rejoindre l'organisation, ce qui vous donnera accès à l'application.",
      closed:
        "Cette application est réservée aux membres de l'organisation, qui ne peut être rejointe que sur invitation. Contactez l'un de ses admins."
    },
    configure: {
      title: "Configurer l'application",
      podProvider: 'Hébergeur',
      storage: 'Porte-données',
      settings: 'Paramètres',
      startOver: 'Recommencer',
      rejected: "L'enregistrement de l'application a été refusé. Vous pouvez choisir un autre porte-données.",
      podProviderIntro:
        "Les données de cette application seront stockées dans un porte-données dont vous serez propriétaire, chez un hébergeur. Choisissez l'hébergeur et connectez-vous avec votre compte, ou créez-en un.",
      signup: 'Créer un compte',
      loggedInAs: 'Connecté en tant que',
      storageIntro:
        "Choisissez maintenant le porte-données de l'application chez votre hébergeur : un porte-données collectif que vous gérez déjà, ou un nouveau, dont vous serez le propriétaire.",
      chooseStorage: 'Choisir le porte-données',
      switchAccount: 'Changer de compte',
      settingsIntro:
        "L'application est enregistrée sur le porte-données. Vérifiez son nom et sa description, que les membres verront.",
      icon: 'Icône',
      iconHelp: "Celle du porte-données, modifiable dans son profil public chez l'hébergeur.",
      noIcon: 'Aucune',
      finish: 'Terminer',
      notConfigured: "Cette application n'est pas encore configurée"
    },
    circles: {
      leadBy: 'Référent',
      affiliates: 'Membres',
      empty: "Aucun cercle pour l'instant",
      purpose: "Raison d'être",
      accountabilities: 'Redevabilités',
      domain: 'Domaine',
      channels: 'Canaux de communication',
      channelsHelp: 'Adresses web, séparées par des espaces',
      invalidChannel: 'Adresse web invalide',
      videoCall: 'Visio',
      partOf: 'Fait partie de',
      subCircles: 'Sous-cercles',
      upcomingMeetings: 'Prochaines réunions',
      noUpcomingMeeting: 'Aucune réunion prévue pour le moment',
      projects: 'Tâches',
      noProject: 'Aucune tâche liée à ce cercle',
      documents: 'Documents',
      noDocument: 'Aucun document lié à ce cercle',
      create: 'Nouveau cercle',
      edit: 'Modifier le cercle'
    },
    events: {
      start: 'Début',
      end: 'Fin',
      endBeforeStart: "L'événement doit se terminer après son début",
      noEventThisMonth: 'Aucun événement ce mois-ci',
      create: 'Nouvel événement',
      edit: "Modifier l'événement"
    },
    tasks: {
      assignedTo: 'Assigné à',
      allAssignees: 'Toutes les personnes',
      status: 'Statut',
      allStatuses: 'Tous les statuts',
      dueDate: 'Échéance',
      create: 'Nouvelle tâche',
      edit: 'Modifier la tâche'
    },
    documents: {
      create: 'Nouveau document',
      edit: 'Modifier le document'
    },
    members: {
      leads: 'Référent de',
      memberOf: 'Membre de',
      tasks: 'Tâches',
      noTask: 'Aucune tâche',
      suggestionMakePublic: 'Les profils des membres sont maintenant publics : rendez le vôtre visible par tous',
      makePublicHelp: "Sinon, votre profil reste visible par les seuls membres, mais n'apparaît pas aux visiteurs.",
      makePublic: 'Rendre public',
      noMember: "Aucun membre n'a encore partagé de profil",
      suggestion: 'Vous ne figurez pas encore dans la liste des membres. Choisissez un profil pour y apparaître',
      suggestionPublic:
        'Vous ne figurez pas encore dans la liste des membres (visible par tous). Choisissez un profil pour y apparaître',
      suggestionHelp: 'Choisissez le profil à partager, ou créez-en un pour cette organisation.',
      chooseProfile: 'Choisir un profil',
      modalTitle: "Bienvenue dans l'organisation !",
      ignore: 'Ignorer',
      later: 'Plus tard',
      sharedProfile: 'Vous apparaissez avec le profil « {{label}} »',
      changeProfile: 'Changer',
      note: 'Présentation',
      webId: 'Identifiant'
    }
  }
};

export default fr;
