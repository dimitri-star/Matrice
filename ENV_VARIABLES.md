# Variables d'environnement

Créez un fichier `.env` à la racine du projet avec les variables suivantes :

## Variables requises

```env
# OpenAI API Keys
VITE_OPENAI_API_KEY_ANALYSIS=votre_cle_api_openai_analysis
VITE_OPENAI_API_KEY_ARCHITECT=votre_cle_api_openai_architect

# Make.com Webhook URL
VITE_MAKE_WEBHOOK_URL=https://hook.eu2.make.com/i2axjnx5q5g2hbx9gdd7y0d2xs9p5pyh
```

## Description des variables

- **VITE_OPENAI_API_KEY_ANALYSIS** : Clé API OpenAI pour l'analyse cadastrale (GPT-4o Vision)
- **VITE_OPENAI_API_KEY_ARCHITECT** : Clé API OpenAI pour le chatbot architecte (GPT-4)
- **VITE_MAKE_WEBHOOK_URL** : URL du webhook Make.com pour l'envoi des données

## Note importante

Dans Vite, toutes les variables d'environnement accessibles côté client doivent être préfixées par `VITE_`.

## Instructions

1. Créez un fichier `.env` à la racine du projet
2. Copiez les variables ci-dessus dans ce fichier
3. Remplacez les valeurs par vos propres clés API si nécessaire
4. Le fichier `.env` est déjà dans `.gitignore` et ne sera pas commité





