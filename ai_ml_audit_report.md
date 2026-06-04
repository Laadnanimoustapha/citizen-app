# Rapport d'Evaluation de la Section IA/ML — Modele REMAKA
**Rapport d'audit de conception et d'ingenierie de modele — Niveau Senior Machine Learning Engineer**
**Projet :** Generateur de Mots de Passe Generatif par IA (REMAKA-SGOP-1M)

---

## Score Global : 4.5 / 10

| Axe d'Evaluation | Note | Statut |
| :--- | :--- | :--- |
| Qualite du Dataset | 4.0 / 10 | Donnees synthetiques issues de regles rigides. Fort biais d'echantillonnage (classe unique 1). |
| Pretraitement des Donnees | 5.0 / 10 | Concatenation globale simple, mais fuites de frontieres (boundary leakage) et absence de delimiteurs de sequences robustes. |
| Ingenierie des Features | 6.0 / 10 | Encodage One-Hot au niveau caractere classique mais limite par la taille fixe de la fenetre (15 caracteres). |
| Selection du Modele | 5.0 / 10 | Reseau LSTM empile sur-dimensionne pour un probleme reductible a un automate ou a un gabarit de regles. |
| Processus d'Entrainement | 4.0 / 10 | Absence critique de jeu de validation (validation split) et de mecanisme d'arret precoce (early stopping). |
| Metriques d'Evaluation | 3.0 / 10 | Evaluation purely qualitative. Pas de mesure de perplexite, d'entropie de Shannon ou de force cryptographique (zxcvbn). |
| Interpretation des Resultats | 5.0 / 10 | Resultats visuellement conformes au gabarit, mais presence de mots inexistants et dependance au germe d'entree (seed). |
| Analyse des Limitations | 6.0 / 10 | Limitations materielles et de latence bien identifiees, mais risque de securite (Pickle) et collision sous-evalues. |

---

## 1. Elements Manquants

*   **Jeu de validation et de test independant :** Absence de division (train/val/test split) pour evaluer la capacite de generalisation et detecter le surapprentissage (overfitting).
*   **Evaluation quantitative de la qualite generative :** Manque d'indicateurs standard de modelisation du langage comme la perplexite (perplexity) ou le taux de perte de validation.
*   **Metriques de securite cryptographique :** Aucune evaluation de la distribution de probabilite des sorties, de l'entropie de Shannon reelle des mots de passe generes, ou de leur score avec des bibliotheques de force comme `zxcvbn`.
*   **Gestion securisee de la persistence du modele :** Absence de format d'echange neutre et securise comme ONNX ou l'utilisation de protocoles de serialisation non executables (JSON/Safetensors au lieu de Pickle pour les dictionnaires de caracteres).
*   **Trace de validation pendant l'entrainement :** Absence de courbes de perte (loss curves) documentant la convergence du modele.

---

## 2. Points Faibles (Failles de Conception ML)

### 2.1 Paradoxe de la Regle vs Reseau de Neurones (Sur-ingenierie)
*   **Description :** Le modele est entraine exclusivement sur des donnees labellisees `1` qui suivent rigoureusement le gabarit `Adjectif (Majuscule) + Nom (Majuscule) + Chiffres + Symbole`.
*   **Critique :** Entrainer un reseau neuronal recurrent recurrent de 1,6 million de parametres pour apprendre une structure deterministe et des dictionnaires de mots statiques est une erreur d'architecture (overkill). Un simple generateur procedural utilisant des dictionnaires de mots et un generateur pseudo-aleatoire securise (CSPRNG) :
    *   Garantirait une conformite de 100% au modele.
    *   Genererait des mots de passe en moins de 1 milliseconde (contre 1 a 2 secondes pour l'inference autoregressive du LSTM).
    *   Ne necessiterait aucun stockage memoire lourd (~6.3 Mo de poids de modele + runtime Tensorflow/Keras).
    *   Eliminerait la dependance a des bibliotheques lourdes de Deep Learning en production.

### 2.2 Fuite de Limites de Sequence (Boundary Leakage)
*   **Description :** Le pretraitement concatene toutes les chaines de mots de passe de la classe 1 en une seule longue chaine separee par des espaces, puis decoupe des fenetres de 15 caracteres.
*   **Problematique :** Le modele apprend a predire le caractere espace comme separateur de mot de passe, ainsi que la transition du symbole final d'un mot de passe vers la premiere lettre majuscule du mot de passe suivant. Lors de l'inference individuelle, les espaces sont simplement omis par filtrage applicatif, ce qui signifie que le modele genere des caracteres inutiles et que l'apprentissage a ete pollue par des transitions inter-enregistrements artificielles.

### 2.3 Risque de Securite par Deserialisation Pickle
*   **Description :** Le chargement de l'etat d'inference utilise `pickle.load()` pour charger les fichiers `char_to_num.pkl`, `num_to_char.pkl` et `good_data.pkl`.
*   **Vulnerabilite :** Le format Pickle est susceptible d'attaques par execution de code arbitraire lors de sa deserialisation. Si un attaquant reussit a ecrire dans le repertoire `/REMAKA/BRAIN`, il peut executer du code avec les privileges du serveur web.

### 2.4 Dependance Etroite au Germe (Seed Bias)
*   **Description :** Dans `SGP.py`, la generation debute en pigeant un segment initial dans les donnees d'entrainement (`random.choice(brain["good_data"])[:SEQ_LENGTH]`).
*   **Problematique :** La diversite des mots de passe generes est fortement conditionnee par ce germe d'entree. Si le germe represente 15 caracteres d'un mot de passe existant, le modele LSTM deterministe aura tendance a reproduire exactement le mot de passe original de la base d'entrainement (memorisation plutot que generalisation), ce qui augmente considerablement le risque de collision et reduit l'entropie de sortie.

---

## 3. Ameliorations Proposees

1.  **Declassement de l'IA pour la generation de production (Recommandation Architecturale) :**
    Utiliser un algorithme procedural standard avec CSPRNG pour generer les mots de passe. Reserver l'usage du modele LSTM a des fins de demonstration academique ou pour des tâches de classification (par exemple, evaluer la force d'un mot de passe saisi par l'utilisateur).
2.  **Correction du pretraitement avec des delimiteurs de sequence (Tokens de controle) :**
    Si l'architecture reseau doit etre conservee, encadrer chaque mot de passe par des jetons de debut de sequence `[SOS]` (Start of Sequence) et de fin de sequence `[EOS]` (End of Sequence) plutot que de concatener par des espaces.
    Exemple : `[SOS]SpicySword3917^[EOS]`
3.  **Introduction d'un fractionnement Train/Val/Test :**
    Ajouter un split standard (par exemple 80% train, 20% validation) lors de l'entrainement pour tracer et visualiser la courbe de perte et s'assurer que le modele ne surapprend pas de maniere catastrophique.
4.  **Calcul quantitatif de la force et de l'entropie :**
    Evaluer l'entropie de Shannon theorique du generateur :
    $$H = -\sum p(x) \log_2 p(x)$$
    Et mesurer systematiquement la force des mots de passe avec `zxcvbn` pour verifier que la distribution generee offre une resistance superieure aux attaques par force brute traditionnelle.
5.  **Migration vers des formats de donnees securises :**
    Remplacer les fichiers Pickle par des structures JSON standards pour le mappage des caracteres, et exporter le reseau de neurones au format ONNX pour accelerer l'inference sans charger l'integrite de TensorFlow.

---

## 4. Rapport Academique (Pret pour le Rapport de PFE)

### 4.y — Conception et Evaluation du Systeme Generatif d'IA (REMAKA)

#### 4.y.1 — Architecture et Modelisation Generative

Le systeme d'aide a la generation de mots de passe robustes integre un modele d'apprentissage profond de type reseau de neurones recurrent recurrent (RNN) au niveau caractere (Character-level RNN). Le but du modele est d'apprendre la distribution conditionnelle des caracteres constituant les mots de passe juges memorisables et robustes afin de predire la sequence la plus probable, caractere par caractere.

##### 4.y.1.1 — Topologie du Reseau LSTM
L'architecture de prediction de sequence utilise des cellules de memoire a long et court terme (LSTM - Long Short-Term Memory) afin de capter les dependances temporelles a longue distance entre les caracteres. La structure du modele se compose de :
*   **Couche d'entree (Input Layer) :** Traite des sequences de dimension $(T_x, V)$ ou $T_x = 15$ (longueur temporelle de la fenetre coulissante) et $V = 77$ (taille du vocabulaire representant les caracteres uniques acceptes).
*   **Premieres cellules LSTM :** Une couche contenant 256 unites LSTM configurée pour retourner les sequences completes ($return\_sequences=True$). Cette configuration permet de propager l'historique complet a la couche superieure.
*   **Regularisation par Dropout (0.2) :** Introduit une desactivation aleatoire de 20% des neurones pour reduire le risque de co-adaptation et de surapprentissage.
*   **Secondes cellules LSTM :** Une couche de 128 unites LSTM retournant uniquement la derniere sortie temporelle ($return\_sequences=False$).
*   **Couche Dense avec Activation Softmax :** Projete la sortie du LSTM vers une distribution de probabilite de dimension $V = 77$, ou chaque composante $i$ represente la probabilite d'apparition du caractere $i$ au pas temporel suivant :
    $$P(y_t = c_i \mid y_{t-1}, y_{t-2}, \dots, y_{t-T_x}) = \frac{e^{z_i}}{\sum_{j=1}^{V} e^{z_j}}$$

##### 4.y.1.2 — Echantillonnage Stochastique avec Temperature
Pour eviter des reponses deterministes ou repetitives, la prediction du caractere suivant applique un facteur de temperature $T$ lors de l'echantillonnage sur la distribution de probabilite Softmax. Soit $z$ le vecteur de logits issu de la couche Dense :
$$q_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}$$
*   Une temperature basse ($T < 0.5$) rend la distribution plus pointue (confiante), favorisant les sequences tres frequentes dans le dataset au detriment de la diversite.
*   Une temperature elevee ($T > 1.0$) aplatit la distribution (entropie elevee), augmentant la variete mais au risque de generer des mots incoherents ou mal orthographies. Le systeme de production fixe la temperature a $T = 0.4$ pour maintenir un compromis optimal entre structure et originalite.

#### 4.y.2 — Analyse Critique et Limites Methodologiques du Systeme ML

Malgre une conformite apparente des sorties (structure adjectif, nom, chiffres et symboles respectee), l'analyse d'ingenierie ML met en evidence plusieurs faiblesses conceptuelles.

##### 4.y.2.1 — Absence de validation croisee et de fractionnement des donnees
Le protocole d'apprentissage documente n'integre pas de separation des donnees en ensembles d'entrainement et de validation. L'entrainement s'effectue sur l'ensemble global sans validation externe. L'absence de courbe de perte de validation empeche la detection systematique du surapprentissage, rendant difficile la distinction entre la capacite du modele a generaliser la structure de la langue et sa memorisation litterale des instances du dataset d'entrainement.

##### 4.y.2.2 — Pretraitement par concatenation brute et fuite spatiale
Le regroupement des mots de passe en une unique sequence textuelle separee par des caracteres d'espacement altere la phase d'apprentissage. Le reseau LSTM consacre une partie de sa capacite de representation a apprendre la distribution des espaces et le passage d'une fin de mot de passe a un debut de mot de passe suivant. Ce choix technique necessite un post-traitement au niveau applicatif pour epurer la sequence generee et reduit l'efficacite de la modelisation intra-mot de passe.

##### 4.y.2.3 — Complexite computationnelle et latence d'inference
L'evaluation du modele montre un cout de calcul eleve. La generation d'un mot de passe de longueur $N$ requiert $N$ etapes d'inference autoregressive. Chaque prediction necessite de re-evaluer l'integrite du reseau LSTM, ce qui induit une latence moyenne de 1 a 2 secondes par requete de creation. Cette performance est incompatible avec des contraintes de haute disponibilite en production.

##### 4.y.2.4 — Sur-parametrisation face a un probleme de regles deterministes
L'echantillon cible (classe 1) etant compose exclusivement de mots de passe construits par l'assemblage algorithmique de regles lexicales rigides, la tâche de generation n'exige pas de capter des correlations non lineaires complexes. L'utilisation d'un reseau de neurones profond est donc sur-dimensionnee par rapport a un automate a etats finis deterministe ou a un generateur de modeles proceduraux base sur des listes de vocabulaire et un generateur de nombres pseudo-aleatoires securise (CSPRNG), qui offrirait un temps d'execution de l'ordre de la microseconde sans surcout memoire.
