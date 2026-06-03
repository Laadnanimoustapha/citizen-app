export interface ComplaintConfirmationData {
  fullName: string;
  referenceNumber: string;
  compType: string;
  ministry: string;
  submittedAt: string;
}

export function buildComplaintConfirmationEmail(
  data: ComplaintConfirmationData
): string {
  const { fullName, referenceNumber, compType, ministry, submittedAt } = data;

  return `
<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Confirmation de reclamation — E-CITIZEN</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2233;">

  <!-- Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
         style="background-color:#f4f6f9;padding:40px 16px;">
    <tr>
      <td align="center">

        <!-- Card -->
        <table width="600" cellpadding="0" cellspacing="0" role="presentation"
               style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;
                      overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0a3d62 0%,#1a6eb5 100%);
                        padding:36px 40px;text-align:center;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:3px;
                         text-transform:uppercase;color:rgba(255,255,255,0.6);">
                Royaume du Maroc
              </p>
              <h1 style="margin:0;font-size:26px;font-weight:700;color:#ffffff;
                          letter-spacing:-0.5px;">
                E-CITIZEN
              </h1>
              <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">
                Portail Officiel des Reclamations Administratives
              </p>
            </td>
          </tr>

          <!-- Status banner -->
          <tr>
            <td style="background:#e8f5e9;padding:16px 40px;border-bottom:1px solid #c8e6c9;">
              <table cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="padding-right:12px;font-size:22px;">&#10003;</td>
                  <td>
                    <p style="margin:0;font-size:14px;font-weight:600;color:#2e7d32;">
                      Reclamation enregistree avec succes
                    </p>
                    <p style="margin:2px 0 0;font-size:12px;color:#43a047;">
                      Votre dossier a ete transmis aux services competents.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#374151;">
                Bonjour <strong>${fullName}</strong>,
              </p>
              <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#374151;">
                Nous confirmons la bonne reception de votre reclamation sur le Portail E-CITIZEN.
                Vous trouverez ci-dessous le recapitulatif de votre dossier ainsi que le recepisse
                officiel en piece jointe.
              </p>

              <!-- Reference highlight -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                     style="background:#f0f5ff;border:1px solid #c7d7f5;border-radius:8px;
                            margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;text-align:center;">
                    <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;
                               text-transform:uppercase;color:#6b7280;">
                      Numero de reference
                    </p>
                    <p style="margin:0;font-size:22px;font-weight:700;letter-spacing:2px;
                               color:#0a3d62;font-family:monospace;">
                      ${referenceNumber}
                    </p>
                    <p style="margin:8px 0 0;font-size:12px;color:#6b7280;">
                      Conservez ce numero pour le suivi de votre dossier.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Details table -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                     style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;
                            margin-bottom:28px;">
                <tr style="background:#f9fafb;">
                  <td colspan="2" style="padding:12px 20px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:1px;
                               text-transform:uppercase;color:#6b7280;">
                      Detail du dossier
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 20px;border-bottom:1px solid #f3f4f6;
                              font-size:13px;color:#6b7280;width:40%;">Type de reclamation</td>
                  <td style="padding:14px 20px;border-bottom:1px solid #f3f4f6;
                              font-size:13px;font-weight:500;color:#1a2233;">${compType}</td>
                </tr>
                <tr>
                  <td style="padding:14px 20px;border-bottom:1px solid #f3f4f6;
                              font-size:13px;color:#6b7280;">Ministere concerne</td>
                  <td style="padding:14px 20px;border-bottom:1px solid #f3f4f6;
                              font-size:13px;font-weight:500;color:#1a2233;">${ministry}</td>
                </tr>
                <tr>
                  <td style="padding:14px 20px;font-size:13px;color:#6b7280;">
                    Date de soumission
                  </td>
                  <td style="padding:14px 20px;font-size:13px;font-weight:500;color:#1a2233;">
                    ${submittedAt}
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
                     style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="https://citizen-app-three.vercel.app/track"
                       style="display:inline-block;background:#0a3d62;color:#ffffff;
                              font-size:14px;font-weight:600;text-decoration:none;
                              padding:14px 32px;border-radius:8px;letter-spacing:0.3px;">
                      Suivre mon dossier
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;line-height:1.7;color:#6b7280;
                         border-top:1px solid #f3f4f6;padding-top:24px;">
                Ce message est genere automatiquement, merci de ne pas y repondre directement.
                Pour toute question, utilisez la section <strong>Suivi</strong> du portail ou
                contactez le support administratif.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #e5e7eb;
                        padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">
                Portail E-CITIZEN — Royaume du Maroc
              </p>
              <p style="margin:0;font-size:11px;color:#d1d5db;">
                Ce courriel confidentiel est destine uniquement a son destinataire.
              </p>
            </td>
          </tr>

        </table>
        <!-- End Card -->

      </td>
    </tr>
  </table>

</body>
</html>
  `.trim();
}

export interface ComplaintStatusUpdateData {
  fullName: string;
  referenceNumber: string;
  status: string;
  updatedAt: string;
}

export function buildComplaintStatusUpdateEmail(data: ComplaintStatusUpdateData): string {
  const { fullName, referenceNumber, status, updatedAt } = data;
  
  const statusLabelFr = status === "review" ? "En cours de traitement (Sous examen)" : "Enregistree";
  const statusLabelAr = status === "review" ? "تحت الدراسة والتحقيق" : "تم التسجيل";

  return `
<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mise a jour de votre dossier — E-CITIZEN</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2233;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f4f6f9;padding:40px 16px;">
    <tr>
      <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0a3d62 0%,#1a6eb5 100%);padding:36px 40px;text-align:center;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.6);">
                Royaume du Maroc
              </p>
              <h1 style="margin:0;font-size:26px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                E-CITIZEN
              </h1>
              <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">
                Portail Officiel des Reclamations Administratives
              </p>
            </td>
          </tr>

          <!-- Status banner -->
          <tr>
            <td style="background:#fff8e1;padding:16px 40px;border-bottom:1px solid #ffe082;">
              <table cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="padding-right:12px;font-size:20px;font-weight:bold;color:#f57f17;">i</td>
                  <td>
                    <p style="margin:0;font-size:14px;font-weight:600;color:#f57f17;">
                      Mise a jour de l'etat du dossier
                    </p>
                    <p style="margin:2px 0 0;font-size:12px;color:#f57f17;">
                      Votre reclamation a change de statut.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#374151;">
                Bonjour <strong>${fullName}</strong>,
              </p>
              <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#374151;">
                Nous vous informons que le statut de votre reclamation referencee <strong>${referenceNumber}</strong> a evolue.
              </p>

              <!-- Status Highlight -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#fffde7;border:1px solid #ffe082;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:20px 24px;text-align:center;">
                    <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6b7280;">
                      Nouveau Statut / الحالة الجديدة
                    </p>
                    <p style="margin:0;font-size:20px;font-weight:700;color:#e65100;">
                      ${statusLabelFr}
                    </p>
                    <p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#e65100;">
                      ${statusLabelAr}
                    </p>
                    <p style="margin:8px 0 0;font-size:12px;color:#6b7280;">
                      Date de modification : ${updatedAt}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="https://citizen-app-three.vercel.app/track?ref=${referenceNumber}" style="display:inline-block;background:#0a3d62;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;letter-spacing:0.3px;">
                      Suivre mon dossier en ligne
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;line-height:1.7;color:#6b7280;border-top:1px solid #f3f4f6;padding-top:24px;">
                Ce message est genere automatiquement, merci de ne pas y repondre directement.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">
                Portail E-CITIZEN — Royaume du Maroc
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
  `.trim();
}

export interface ComplaintResolvedData {
  fullName: string;
  referenceNumber: string;
  resolutionDetails: string;
  signatory: string;
  resolvedAt: string;
}

export function buildComplaintResolvedEmail(data: ComplaintResolvedData): string {
  const { fullName, referenceNumber, resolutionDetails, signatory, resolvedAt } = data;

  return `
<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Resolution de votre dossier — E-CITIZEN</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:#1a2233;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f4f6f9;padding:40px 16px;">
    <tr>
      <td align="center">

        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#0a3d62 0%,#1a6eb5 100%);padding:36px 40px;text-align:center;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.6);">
                Royaume du Maroc
              </p>
              <h1 style="margin:0;font-size:26px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                E-CITIZEN
              </h1>
              <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">
                Portail Officiel des Reclamations Administratives
              </p>
            </td>
          </tr>

          <!-- Resolved Banner -->
          <tr>
            <td style="background:#e8f5e9;padding:16px 40px;border-bottom:1px solid #c8e6c9;">
              <table cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="padding-right:12px;font-size:22px;font-weight:bold;color:#2e7d32;">V</td>
                  <td>
                    <p style="margin:0;font-size:14px;font-weight:600;color:#2e7d32;">
                      Dossier traite et resolu
                    </p>
                    <p style="margin:2px 0 0;font-size:12px;color:#43a047;">
                      Une decision administrative a ete prise concernant votre reclamation.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#374151;">
                Bonjour <strong>${fullName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#374151;">
                Nous vous informons que votre reclamation referencee <strong>${referenceNumber}</strong> a ete resolue et cloturee par les services concernes.
              </p>
              <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#374151;">
                Veuillez trouver ci-dessous les details de la decision de resolution ainsi que le <strong>Rapport de Cloture PDF officiel</strong> en piece jointe de ce courriel.
              </p>

              <!-- Resolution Details Box -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:28px;">
                <tr style="background:#f9fafb;">
                  <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#6b7280;">
                      Details du traitement
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;font-size:14px;line-height:1.6;color:#1f2937;">
                    <blockquote style="margin:0;padding-left:14px;border-left:3px solid #1a6eb5;font-style:italic;color:#4b5563;">
                      ${resolutionDetails}
                    </blockquote>
                    <p style="margin:16px 0 0;font-size:12px;color:#6b7280;">
                      <strong>Signataire / مصلحة :</strong> ${signatory}
                    </p>
                    <p style="margin:4px 0 0;font-size:12px;color:#6b7280;">
                      <strong>Date de resolution :</strong> ${resolvedAt}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
                <tr>
                  <td align="center">
                    <a href="https://citizen-app-three.vercel.app/track?ref=${referenceNumber}" style="display:inline-block;background:#0a3d62;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;letter-spacing:0.3px;">
                      Consulter sur le portail
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;line-height:1.7;color:#6b7280;border-top:1px solid #f3f4f6;padding-top:24px;">
                Le rapport officiel ci-joint constitue votre attestation de cloture. Merci de le conserver precieusement.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">
                Portail E-CITIZEN — Royaume du Maroc
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
  `.trim();
}
