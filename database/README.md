# Base de données MongoDB

Collections utilisées par l'application :

| Collection | Modèle Mongoose | Description |
|------------|-----------------|-------------|
| `users` | User | Comptes (admin, agent, client) |
| `trailers` | Trailer | Remorques |
| `shipments` | Shipment | Expéditions import/export |
| `shipmenttrackings` | ShipmentTracking | Historique suivi temps réel |
| `incidents` | Incident | Incidents logistiques |
| `documents` | Document | Fichiers liés aux expéditions |
| `notifications` | Notification | Alertes système |

Connexion : variable `MONGODB_URI` dans `backend/.env`
