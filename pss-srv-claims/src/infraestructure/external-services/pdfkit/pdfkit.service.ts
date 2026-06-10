import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { DateTime } from 'luxon';
import * as path from 'path';
import puppeteer from 'puppeteer';
import { S3Folders } from 'src/application/legacy-claim-declaration/document/enums/s3-folders.enum';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { Document } from 'src/domain/legacy-claim-declaration/document/document.entity';
import { ThirdPartyInvolved } from 'src/domain/legacy-claim-declaration/third-party-involved/entities/third-party-involved.entity';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { CommonDocsService } from '../common-docs-service/common-docs.service';
import { CryptoJsService } from '../crypto-js/crypto-js.service';

@Injectable()
export class PdfKitService {
  constructor(
    private readonly httpService: HttpService,
    private readonly cryptoJsService: CryptoJsService,
    private readonly commonDocsService: CommonDocsService,
    private readonly logger: LoggerService,
  ) {}

  async htmlToPdf(claimData: Claim): Promise<Buffer> {
    this.logger.customInfo('PdfKitService.htmlToPdf', {
      claimData,
    });
    const browser = await puppeteer.launch({
      executablePath: '/usr/bin/chromium-browser',
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-software-rasterizer',
      ],
      protocolTimeout: 200000,
    });

    this.logger.customInfo('PdfKitService.htmlToPdf', {
      browser,
    });
    const page = await browser.newPage();
    this.logger.customInfo('PdfKitService.htmlToPdf', {
      page,
    });
    // Leer el contenido HTML del archivo
    const htmlFilePath = path.join(__dirname, 'doc.html');
    const htmlContent = fs.readFileSync(htmlFilePath, 'utf8');

    // Inyectar datos dinámicos en el HTML
    const modifiedHtmlContent = await this.injectClaimData(
      htmlContent,
      claimData,
    );
    this.logger.customInfo('PdfKitService.htmlToPdf', {
      modifiedHtmlContentIsOK: !!modifiedHtmlContent,
    });
    await page.setContent(modifiedHtmlContent); // Establecer el contenido HTML

    // Agregar el archivo CSS
    const cssFilePath = path.join(__dirname, 'test.css');
    await page.addStyleTag({ path: cssFilePath });

    // Generar PDF a partir del contenido HTML
    const pdfBuffer = await page.pdf({
      // path: 'output.pdf',
      format: 'A4',
      printBackground: true,
    });

    await browser.close();

    return pdfBuffer;
  }

  private injectThirdParties(thirdPartyInvolved: ThirdPartyInvolved) {
    const {
      propertyInvolved = '',
      peopleInjured = '',
      thirdPartyInformationAvailable = false,
      thirdPartyInvolvedInformation = [],
    } = thirdPartyInvolved;

    const template = thirdPartyInvolvedInformation
      .map(
        (
          {
            thirdPartyPersonOrPropertyInformation,
            thirdPartyVehicleInformation,
          },
          index,
        ) => {
          // Otros bienes o personas
          if (thirdPartyPersonOrPropertyInformation) {
            return `
            <tr>
              <th colspan="5" class="hd-third-title">Tercero ${++index}</th>
            </tr>
            <tr>
              <th colspan="1">Auto o bien involucrado</th>
              <th colspan="2">Terceros con lesiones corporales</th>
              <th colspan="2">Tiene información de terceros</th>
            </tr>
            <tr>
              <td colspan="1">${propertyInvolved ? 'Sí' : 'No'}</td>
              <td colspan="2">${peopleInjured ? 'Sí' : 'No'}</td>
              <td colspan="2">${
                thirdPartyInformationAvailable ? 'Sí' : 'No'
              }</td>
            </tr>
            <tr>
              <th colspan="1">Tipo de información</th>
              <th colspan="4">Detalle del daño</th>
            </tr>
            <tr>
              <td colspan="1">Otros bienes y/o personas</td>
              <td colspan="4">${
                thirdPartyPersonOrPropertyInformation?.damageDetail || ''
              }</td>
            </tr>
            <tr>
              <th colspan="5">Tipo de bien y/o lesión física</th>
            </tr>
            <tr>
              <td colspan="5">${
                thirdPartyPersonOrPropertyInformation?.damageDescription || ''
              }</td>
            </tr>
            <tr>
              <th colspan="2">Nombre completo del tercero</th>
              <th colspan="1">Teléfono del tercero</th>
              <th colspan="2">Otro dato</th>
            </tr>
            <tr>
              <td colspan="2">${
                thirdPartyPersonOrPropertyInformation?.contactName || ''
              }</td>
              <td colspan="1">${
                thirdPartyPersonOrPropertyInformation?.phoneContact || ''
              }</td>
              <td colspan="2">${
                thirdPartyPersonOrPropertyInformation?.additionalNotes || ''
              }</td>
            </tr>
          `;
          } else {
            return `
          <tr>
            <th colspan="5" class="hd-third-title">Tercero ${++index}</th>
          </tr>
          <tr>
            <th colspan="1">Auto o bien involucrado</th>
            <th colspan="2">Terceros con lesiones corporales</th>
            <th colspan="2">Tiene información de terceros</th>
          </tr>
          <tr>
            <td colspan="1">${propertyInvolved ? 'Sí' : 'No'}</td>
            <td colspan="2">${peopleInjured ? 'Sí' : 'No'}</td>
            <td colspan="2">${thirdPartyInformationAvailable ? 'Sí' : 'No'}</td>
          </tr>
  
          <tr>
            <th colspan="1">Tipo de información</th>
            <th colspan="4">Detalle del daño</th>
          </tr>
          <tr>
            <td colspan="1">${'Daño vehículo del tecero'}</td>
            <td colspan="4">${
              thirdPartyVehicleInformation?.damageDescription || ''
            }}</td>
          </tr>
  
          <tr>
            <th colspan="1">Patente tercero</th>
            <th colspan="1">RUT tercero</th>
            <th colspan="3">Nombre completo del tercero</th>
          </tr>
          <tr>
            <td colspan="1">${
              thirdPartyVehicleInformation?.vehiclePlate || ''
            }</td>
            <td colspan="1">${
              thirdPartyVehicleInformation?.identityNumber || ''
            }</td>
            <td colspan="3">${
              thirdPartyVehicleInformation?.thirdPartyFullName || ''
            }</td>
          </tr>
  
          <tr>
            <th colspan="1">Teléfono del tercero</th>
            <th colspan="2">Correo electrónico del tercero</th>
            <th colspan="1">Seguro del tercero</th>
            <th colspan="1">Alcoholemia del tercero</th>
          </tr>
          <tr>
            <td colspan="1">${
              thirdPartyVehicleInformation.phoneNumber || ''
            }</td>
            <td colspan="2">${thirdPartyVehicleInformation.email || ''}</td>
            <td colspan="1">${
              thirdPartyVehicleInformation.hasInsurance ? 'Sí' : 'No'
            }</td>
            <td colspan="1">${
              thirdPartyVehicleInformation.alcoholTestConducted ? 'Sí' : 'No'
            }</td>
          </tr>
          `;
          }
        },
      )
      .join(' ');

    return propertyInvolved
      ? `
      <table>
        <tr>
          <th colspan="5" class="hd-title">Daños a terceros</th>
        </tr>
        ${template}
      </table>
    `
      : '';
  }

  private async injectDocuments(documents: Document[]): Promise<string> {
    const docContentList = await this.getDocumentsContent(documents);

    const documentRows = docContentList
      .map((document: any) => {
        if (document.ext.toLocaleLowerCase() == 'pdf')
          return `
          <tr>
            <td colspan="2">${document.description}</td>
            <td colspan="3" style="cursor: pointer">
              <a href="${document.url}" target="_blank" class="doc-link"
                >Documento adjunto</a
              >
            </td>
          </tr>
        `;
      })
      .join('');

    const partialTemplate = `
    <div style="page-break-after: always"></div>
    
    <section id="page-3">
      <div style="display: flex; justify-content: space-between">
        <div>
          <h1>Denuncia de Siniestro de Vehículo</h1>
          <p>Id de Seguimiento: {{shortId}}</p>
        </div>
        <img
          src="https://visual-resources.s3.amazonaws.com/Logos_gama_Mobility_NegroXl.png"
          alt="logo"
          width="200px"
        />
      </div>

      <table>
        <tr>
          <th colspan="5" class="hd-title">Documentos adjuntos</th>
        </tr>
        ${documentRows}
      </table>
    </section>`;

    if (documentRows.length) {
      return partialTemplate;
    }

    return '';
  }

  private async injectImages(documents: Document[]): Promise<string> {
    const docContentList = await this.getDocumentsContent(documents);
    const allowwedTypes = ['jpg', 'jpeg', 'png'];
    const documentPages = docContentList
      .map(({ content, ext }) => {
        if (allowwedTypes.includes(ext)) {
          return `
          <div style="page-break-after: always"></div>

          <section id="document-page">
            <div style="display: flex; justify-content: space-between">
              <div>
                <h1>Denuncia de Siniestro de Vehículo</h1>
                <p>Id de Seguimiento: {{shortId}}</p>
              </div>
              <img
                src="https://visual-resources.s3.amazonaws.com/Logos_gama_Mobility_NegroXl.png"
                alt="logo"
                width="200px"
              />
            </div>
  
            <div class="doc-img">
              <img src="data:image/${ext};base64,${content}" alt="Base 64 Image">
            </div>
          </section>
        `;
        }
      })
      .join('');

    if (documentPages.length) {
      return documentPages;
    }

    return '';
  }

  private async injectClaimData(
    htmlContent: string,
    {
      claimDate,
      claimTime,
      address,
      policeReport,
      thirdPartyInvolved,
      signages,
      claimCause,
      description,
      additionalNotes,
      vehicleDamageComponents,
      vehicle,
      declarant,
      driver,
      shortId,
      hasAPoliceReport,
      documents,
    }: Claim,
  ): Promise<string> {
    htmlContent = htmlContent.replace(
      '{{claimDate}}',
      DateTime.fromISO(claimDate as any).toFormat('dd/MM/yyyy') || '',
    );
    htmlContent = htmlContent.replace(
      '{{claimTime}}',
      claimTime?.toString() || '',
    );
    htmlContent = htmlContent.replace(
      '{{claimAddress}}',
      address?.streetAndNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{regionName}}',
      address?.commune?.region?.regionName || '',
    );
    htmlContent = htmlContent.replace(
      '{{communeName}}',
      address?.commune?.communeName || '',
    );
    htmlContent = htmlContent.replace('{{city}}', address?.city || '');
    htmlContent = htmlContent.replace(
      '{{reportDate}}',
      hasAPoliceReport
        ? DateTime.fromISO(policeReport?.reportDate as any).toFormat(
            'dd/MM/yyyy',
          )
        : '',
    );
    htmlContent = htmlContent.replace(
      '{{reportId}}',
      policeReport?.policeReportNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{policeUnit}}',
      policeReport?.policeStationReference || '',
    );
    htmlContent = htmlContent.replace(
      '{{alcoholTest}}',
      policeReport?.alcoholTestConducted ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{peopleInjured}}',
      thirdPartyInvolved?.peopleInjured ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{signages}}',
      signages?.map((s) => s.name).toString() || '',
    );
    htmlContent = htmlContent.replace(
      '{{isLicenseRetained}}',
      policeReport?.hasARetainedLicense ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{isCitationCourt}}',
      policeReport?.hasACourtDate ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{courtCitationDate}}',
      policeReport?.hasACourtDate
        ? DateTime.fromISO(
            policeReport?.judicialCourt?.citationDate as any,
          ).toFormat('dd/MM/yyyy')
        : '',
    );
    htmlContent = htmlContent.replace(
      '{{courtName}}',
      policeReport?.judicialCourt?.name || '',
    );
    htmlContent = htmlContent.replace(
      '{{magnitude}}',
      claimCause?.claimType?.name || '',
    );
    htmlContent = htmlContent.replace('{{cause}}', claimCause?.name || '');
    htmlContent = htmlContent.replace(
      '{{claimDescription}}',
      description || '',
    );
    htmlContent = htmlContent.replace(
      '{{carDamageDescription}}',
      vehicleDamageComponents || '',
    );
    htmlContent = htmlContent.replace(
      '{{anotherObservations}}',
      additionalNotes || '',
    );
    htmlContent = htmlContent.replace('{{plate}}', vehicle?.deviceId || '');
    htmlContent = htmlContent.replace('{{brand}}', vehicle?.brand || '');
    htmlContent = htmlContent.replace('{{model}}', vehicle?.model || '');
    htmlContent = htmlContent.replace('{{year}}', vehicle?.year || '');
    htmlContent = htmlContent.replace(
      '{{chasis}}',
      vehicle?.chasisNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{motorNumber}}',
      vehicle?.engineNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{declarantIdentifierNumber}}',
      declarant?.declarantIdentityNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{declarantName}}',
      declarant?.declarantFullName || '',
    );
    htmlContent = htmlContent.replace(
      '{{declarantPhoneNumber}}',
      declarant?.phoneNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{declarantEmail}}',
      declarant?.emails?.toString() || '',
    );
    htmlContent = htmlContent.replace(
      '{{driverIdentifierNumber}}',
      driver?.identityNumber || '',
    );
    htmlContent = htmlContent.replace('{{driverName}}', driver?.fullName || '');
    htmlContent = htmlContent.replace(
      '{{driverPhoneNumber}}',
      driver?.phoneNumber || '',
    );
    htmlContent = htmlContent.replace(
      '{{driverEmail}}',
      driver?.emails.toString() || '',
    );
    htmlContent = htmlContent.replace(
      '{{driverlicenseType}}',
      driver?.licenseType?.name || '',
    );
    htmlContent = htmlContent.replace(
      '{{driverLicenseClass}}',
      driver?.licenseClass?.name || '',
    );
    htmlContent = htmlContent.replace(
      '{{driverIsGuilty}}',
      driver?.isConsideredGuilty ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{isValidLicense}}',
      driver?.hasValidLicense ? 'Sí' : 'No',
    );
    htmlContent = htmlContent.replace(
      '{{licenseEndDate}}',
      DateTime.fromISO(driver?.licenseValidityStartDate as any).toFormat(
        'dd/MM/yyyy',
      ) || '',
    );
    htmlContent = htmlContent.replace(
      '{{thirdPartiesInformation}}',
      this.injectThirdParties(thirdPartyInvolved),
    );

    //Page 2
    htmlContent = htmlContent.replace(
      '{{pdfDocumentsSection}}',
      await this.injectDocuments(documents),
    );

    // Images pages
    htmlContent = htmlContent.replace(
      '{{imgDocumentsSection}}',
      await this.injectImages(documents),
    );

    htmlContent = htmlContent.replace(/{{shortId}}/g, shortId || '');

    return htmlContent;
  }

  private async getDocumentsContent(documents: Document[]): Promise<any> {
    return await Promise.all(
      documents
        .filter((doc) => doc.filename !== null)
        .map(async (doc) => ({
          filename: doc.filename,
          description: `${
            doc.documentType?.code.includes('DOCA')
              ? doc.documentType?.name
              : doc.description
          }`,
          ext: doc.filename?.split('.').pop(),
          code: doc.documentType?.code,
          url: `${
            process.env.PUBLIC_DOCUMENTS_URL
          }?accessKey=${this.cryptoJsService.encryptAndEncodeObject(doc?.id)}`,
          content: (
            await this.commonDocsService.getObject({
              filename: doc.filename,
              folder: S3Folders.CLAIM_ANALYSIS,
              subFolder: doc.createdAt.getFullYear().toString(),
            })
          ).buffer,
        })),
    );
  }
}
