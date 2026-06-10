import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import moment from 'moment';
import { ClaimCauseService } from 'src/application/legacy-claim-declaration/claim-cause/claim-cause.service';
import { DocumentService } from 'src/application/legacy-claim-declaration/document/document.service';
import { PoliceReportService } from 'src/application/legacy-claim-declaration/police-report/police-report.service';
import { UserService } from 'src/application/user/user.service';
import { Claim } from 'src/domain/legacy-claim-declaration/claim/entities/claim.entity';
import { ClaimStatusEnum } from 'src/domain/legacy-claim-declaration/claim/enums/claim-status.enum';
import { LicenseClass } from 'src/domain/legacy-claim-declaration/license-class.entity';
import { LicenseType } from 'src/domain/legacy-claim-declaration/license-type.entity';
import { Commune } from 'src/domain/legacy-claim-declaration/location/commune.entity';
import { Signage } from 'src/domain/legacy-claim-declaration/signage.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { RolesEnum } from 'src/infraestructure/common/enums/rol-type.enum';
import {
  claveMetadata,
  cloneFullObject,
  convertirAFechaCorta,
  flattenObject,
  formatedBoolean,
  isObjectEmpty,
  replaceDashWithNull,
  transformToTimeString,
} from 'src/infraestructure/common/helpers/update-blog.helper';
import { handleDBExceptions } from 'src/infraestructure/exceptions/db.exceptions';
import { LoggerService } from 'src/infraestructure/logger/logger.service';
import { Repository } from 'typeorm';
import { ClaimBlogService } from '../../blog/claim-blog.service';
import { ClaimMailerService } from '../../mailer/claim-mailer.service';
import { OSDescriptionsEnum } from '../../service-order/enums/OS365.enum';
import { ServiceOrderService } from '../../service-order/service-order.service';
import { ClaimCreateDto } from '../dto/create-claim/create.claim.dto';
import { PutClaimDto } from '../dto/put-claim/put.claim.dto';
import { ClaimFindService } from './claim-find.service';
import { ClaimStatusService } from './claim-status.service';

@Injectable()
export class ClaimManageService extends BaseService<Claim> {
  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Signage)
    private readonly signageRepository: Repository<Signage>,
    @InjectRepository(LicenseClass)
    private readonly liceseClassRepository: Repository<LicenseClass>,
    @InjectRepository(LicenseType)
    private readonly liceseTypeRepository: Repository<LicenseType>,
    @InjectRepository(Commune)
    private readonly communeRepository: Repository<Commune>,

    private readonly logger: LoggerService,
    private readonly documentService: DocumentService,
    private readonly claimCauseService: ClaimCauseService,
    private readonly policeReportService: PoliceReportService,
    private readonly claimStatusService: ClaimStatusService,
    private readonly serviceOrderService: ServiceOrderService,
    private readonly claimMailerService: ClaimMailerService,
    private readonly claimFindService: ClaimFindService,
    private readonly claimBlogService: ClaimBlogService,
    private readonly userService: UserService,
  ) {
    super(claimRepository);
  }

  createClaim(claimCreateDto: ClaimCreateDto) {
    return this.claimRepository.create(claimCreateDto);
  }

  async postClaim(claimCreateDto: ClaimCreateDto) {
    try {
      const { claimTypeId, policeReport, serviceOrder, analystId } =
        claimCreateDto;
      const createdClaim = this.createClaim(claimCreateDto);

      const savedClaim = await this.claimRepository.save({
        ...createdClaim,
        policeReport:
          (await this.policeReportService.create(policeReport)) || null,
        claimCause: claimTypeId
          ? await this.claimCauseService.findNoApplyCauseByClaimId(claimTypeId)
          : null,
        declarant: {
          customerIdentityNumber: serviceOrder.customerRut || null,
          customerName: serviceOrder.customerName || null,
        },
        user: analystId
          ? await this.userService.findOneOnAMService(analystId)
          : null,
      });

      const shortId = await this.generateShortId(savedClaim);
      await this.claimStatusService.create({
        claim: savedClaim,
        name: ClaimStatusEnum.NOT_REPORTED,
        rejectionReason: OSDescriptionsEnum.NO_DENUNCI,
      });

      await this.documentService.createAllDocumentsForClaim(savedClaim);

      await this.serviceOrderService.updateOSbyPostClaim({ serviceOrder });

      // await this.claimMailerService.sendPreventive3Mail(savedClaim.id);
      return { shortId };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.postClaim ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async findByShortId(shortId: string) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { shortId },
        relations: ['documents.documentType', 'vehicle'],
      });
      if (!foundClaim)
        throw new NotFoundException('The claim short id doesnt exists');
      return foundClaim;
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.findByShortId ERROR`,
        error,
      );
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async isTheOSValid(osId: string, claim: Claim) {
    try {
      const foundClaim = await this.claimRepository.findOne({
        where: { serviceOrder: { osId } },
        relations: ['serviceOrder'],
      });

      if (
        foundClaim &&
        foundClaim.serviceOrder.osId &&
        foundClaim?.id !== claim.id
      )
        throw new ConflictException('The osid already has a claim');
    } catch (error) {
      if (error instanceof HttpException) throw error;
    }
  }

  async putClaim(id: string, putClaimDto: PutClaimDto) {
    const {
      signages,
      claimCauseId,
      role,
      userId,
      thirdPartyInvolved,
      driver,
      address,
      claimDate,
      policeReport,
      serviceOrder,
      totalLossAnalysis,
      generalManagement,
      ...rest
    } = putClaimDto;
    try {
      const claim = await this.claimFindService.findOneWithAllProps(id);

      if (
        claim.claimStatus.name !== ClaimStatusEnum.JOINED &&
        claim.claimStatus.name !== ClaimStatusEnum.IN_PROGRESS &&
        role !== RolesEnum.PSS_ADMIN
      ) {
        throw new UnauthorizedException(
          'The current claim or user does not have the necessary requirements to modify the claim',
        );
      }

      if (
        role !== RolesEnum.PSS_ADMIN &&
        role !== RolesEnum.PSS_ANALYSTS_CLAIMS
      ) {
        throw new UnauthorizedException(
          'The user does not have the necessary role to perform this action',
        );
      }

      await this.claimFindService.isValidPermissionToManageClaim({
        id,
        role,
        userId,
      });

      if (putClaimDto?.serviceOrder?.osId)
        await this.isTheOSValid(putClaimDto?.serviceOrder?.osId, claim);

      const originalClaim = cloneFullObject(claim);

      if (thirdPartyInvolved) {
        delete thirdPartyInvolved?.id;
        delete claim?.thirdPartyInvolved;
        thirdPartyInvolved?.thirdPartyInvolvedInformation?.forEach(
          (thirdParty) => {
            delete thirdParty?.id;
            delete thirdParty?.thirdPartyInvolvedId;
            delete thirdParty?.thirdPartyPersonOrPropertyInformationId;
            delete thirdParty?.thirdPartyPersonOrPropertyInformation?.id;
            delete thirdParty?.thirdPartyVehicleInformation?.id;
          },
        );
      }

      const mergedClaim = this.claimRepository.merge(claim, {
        ...rest,
        claimDate: claimDate
          ? moment(claimDate).utcOffset('+01:00')
          : undefined,
        thirdPartyInvolved: thirdPartyInvolved || null,
        driver: driver
          ? {
              ...driver,
              licenseValidityStartDate: driver?.licenseValidityStartDate
                ? moment(driver.licenseValidityStartDate).utcOffset('+01:00')
                : null,
              licenseValidityEndDate: driver?.licenseValidityEndDate
                ? moment(driver.licenseValidityEndDate).utcOffset('+01:00')
                : null,
            }
          : undefined,
        policeReport: policeReport
          ? {
              ...policeReport,
              reportDate: policeReport?.reportDate
                ? moment(policeReport.reportDate).utcOffset('+01:00')
                : null,

              judicialCourt: policeReport?.judicialCourt
                ? {
                    citationDate: policeReport.judicialCourt?.citationDate
                      ? moment(
                          policeReport.judicialCourt?.citationDate,
                        ).utcOffset('+01:00')
                      : null,
                    name: policeReport.judicialCourt?.name
                      ? policeReport.judicialCourt.name
                      : null,
                  }
                : null,
            }
          : null,
        serviceOrder: serviceOrder
          ? {
              ...serviceOrder,
              workshopEntryDate: serviceOrder?.workshopEntryDate
                ? moment(serviceOrder.workshopEntryDate).utcOffset('+01:00')
                : null,
              workshopDepartureDate: serviceOrder?.workshopDepartureDate
                ? moment(serviceOrder.workshopDepartureDate).utcOffset('+01:00')
                : null,
            }
          : null,
        totalLossAnalysis: totalLossAnalysis
          ? {
              ...totalLossAnalysis,
              lossDeclaredDate: totalLossAnalysis?.lossDeclaredDate
                ? moment(totalLossAnalysis.lossDeclaredDate).utcOffset('+01:00')
                : null,
              dateKeysReceived: totalLossAnalysis?.dateKeysReceived
                ? moment(totalLossAnalysis.dateKeysReceived).utcOffset('+01:00')
                : null,
              foundVehicleDate: totalLossAnalysis?.foundVehicleDate
                ? moment(totalLossAnalysis.foundVehicleDate).utcOffset('+01:00')
                : null,
            }
          : null,
        generalManagement: generalManagement
          ? {
              ...generalManagement,
              rescuedVehicleDate: generalManagement?.rescuedVehicleDate
                ? moment(generalManagement.rescuedVehicleDate).utcOffset(
                    '+01:00',
                  )
                : null,
            }
          : null,
        address,
      });

      if (claimCauseId) {
        mergedClaim.claimCause = await this.claimCauseService.findOne(
          claimCauseId,
        );
      }

      if (driver?.licenseClassId) {
        mergedClaim.driver.licenseClass =
          (await this.liceseClassRepository.findOne({
            where: { id: driver?.licenseClassId },
          })) || null;
      }

      if (driver?.licenseTypeId) {
        mergedClaim.driver.licenseType =
          (await this.liceseTypeRepository.findOne({
            where: { id: driver?.licenseTypeId },
          })) || null;
      }

      if (address?.communeId) {
        mergedClaim.address.commune =
          (await this.communeRepository.findOne({
            where: { id: address.communeId },
            relations: ['region'],
          })) || null;
      }

      if (signages) {
        mergedClaim.signages = await this.mapSignages(signages);
      }

      const savedClaim = await this.claimRepository.save(mergedClaim);
      if (
        mergedClaim?.serviceOrder?.osId &&
        mergedClaim?.serviceOrder?.claimWarranty
      ) {
        await this.serviceOrderService.updateOSbyPutClaim(
          {
            serviceOrder: mergedClaim?.serviceOrder,
          },
          claim?.claimStatus?.name,
        );

        if (!mergedClaim?.generalManagement?.mailSendingDate1)
          await this.claimMailerService.sendPreventive1Mail(mergedClaim.id);
      }

      await this.insertBlogEntry(
        userId,
        savedClaim.id,
        originalClaim,
        mergedClaim,
      );

      return { id: savedClaim.id };
    } catch (error) {
      this.logger.customError(`${this.getNamespace()}.putClaim ERROR`, error);
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async mapSignages(siganesListIds: string[]): Promise<Signage[]> {
    return (
      await Promise.all(
        siganesListIds.map(
          async (id) => await this.signageRepository.findOne({ where: { id } }),
        ),
      )
    ).filter((signage) => signage !== null);
  }

  async insertBlogEntry(
    userId: string,
    claimId: string,
    originalClaim: object,
    mergedClaim: object,
  ) {
    if (
      originalClaim?.['totalLossAnalysis'] === null &&
      mergedClaim?.['totalLossAnalysis'] !== null
    ) {
      originalClaim['totalLossAnalysis'] = {
        id: null,
        lossType: null,
        lossDescription: null,
        coverage: null,
        lossDeclaredDate: null,
        lossLocation: null,
        reportedTheft: null,
        hasGps: null,
        gpsCompany: null,
        gpsStatus: null,
        lossManage: null,
        hasKeys: null,
        dateKeysReceived: null,
        receptorKeysName: null,
        foundVehicle: null,
        foundVehicleDate: null,
        foundVehicleReport: null,
        foundVehicleReportSentBy: null,
      };
    }
    if (
      originalClaim?.['policeReport'] === null &&
      mergedClaim?.['policeReport'] !== null
    ) {
      originalClaim['policeReport'] = {
        id: null,
        policeStationReference: null,
        declarationDate: null,
        policeReportNumber: null,
        hasACourtDate: null,
        hasARetainedLicense: null,
        reportDate: null,
        alcoholTestConducted: null,
        InjuriesOcurred: null,
        judicialCourt: {
          id: null,
          name: null,
          citationDate: null,
        },
      };
    }

    const changesDetectedInClaim = this.compareObjects(
      replaceDashWithNull(originalClaim),
      replaceDashWithNull(mergedClaim),
    );

    const cleanedUpdateds = this.compareDateTimes(changesDetectedInClaim);

    const textGeneratedWithUpdates = this.generateTextWithUpdates(
      changesDetectedInClaim,
    );
    const foundUser = await this.userService.findOneOnAMService(userId);
    const unchangedMessage = `${foundUser.fullname} intentó modificar, pero los valores permanecen sin cambios.`;
    let observation = unchangedMessage;

    if (!isObjectEmpty(cleanedUpdateds)) {
      observation = `<b>${foundUser.fullname} modificó</b><br/> ${textGeneratedWithUpdates}`;
      observation = observation.replace(/'null'/g, "'vacío'");
      observation = observation.replace(/'undefined'/g, "'vacío'");
      observation = observation.replace(/<br\/><br\/>/g, '<br/>');
      observation = observation.replace(
        /^<b>[\w\s]+ modificó<\/b><br\/> <b>"DAÑOS A TERCEROS": <\/b><br\/> <br\/>$/,
        unchangedMessage,
      );
    }
    await this.claimBlogService.systemSave({
      userId,
      claimId: claimId,
      observation,
    });
  }

  private generateTextWithUpdates = (updatedClaim) => {
    const sortedSection = [
      'Datos de declarante',
      'Datos del conductor',
      'Descripción del accidente',
      'Antecedentes del siniestro',
      'Daños a terceros',
      'Adjuntar documentos',
      'General',
    ];
    const resultado = {};
    for (const key in updatedClaim) {
      const newSection = this.getSectionForThirdPartyInvolved(key);
      const seccion = claveMetadata()[newSection]?.seccion;
      const title = claveMetadata()[newSection]?.title;

      if (!resultado[seccion]) {
        resultado[seccion] = [];
      }

      resultado[seccion] = [
        ...resultado[seccion],
        {
          seccion,
          title,
          valorAnterior: updatedClaim[key].valorAnterior,
          valorNuevo: updatedClaim[key].valorNuevo,
        },
      ];
    }

    const sortedResul = {};
    sortedSection.forEach((element) => {
      if (resultado.hasOwnProperty(element)) {
        sortedResul[element] = resultado[element];
      }
    });

    let text = '';
    for (const section in sortedResul) {
      text += `<b>"${section?.toLocaleUpperCase()}": </b><br/>`;
      /* let count = 1; */
      const length = sortedResul[section].length;
      sortedResul[section].forEach((element) => {
        const title = element.title;
        const valorAnterior = formatedBoolean(element.valorAnterior);
        const valorNuevo = formatedBoolean(element.valorNuevo);

        // terceros
        if (element['title'] === 'Información del Tercero') {
          text += ` ${valorAnterior}<br/>`;
        } else {
          text += `<b>"${title}"</b><br/> de '${valorAnterior}' a '${valorNuevo}' <br/>`;
        }
      });
    }

    return text;
  };

  private getSectionForThirdPartyInvolved = (text: string) => {
    const compare = [
      /(.+)\.\d+$/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.(.+)/,
    ];

    for (const key of compare) {
      const regex = new RegExp(key);
      const match = regex.exec(text);
      if (match) {
        return match[1];
      }
    }
    return text;
  };

  private async generateShortId(claim: Claim) {
    const shortId = `${claim.id.substring(0, 4)}${claim.id.slice(
      -4,
    )}`.toUpperCase();
    return (await this.claimRepository.save({ ...claim, shortId })).shortId;
  }

  private compareObjects = (objetoAnterior, objetoNuevo, ruta = '') => {
    const propiedadesActualizadas = {};

    for (const propiedad in objetoAnterior) {
      const rutaActual = ruta ? `${ruta}.${propiedad}` : propiedad;
      const valorAnterior =
        moment.isMoment(objetoNuevo?.[propiedad]) &&
        objetoAnterior?.[propiedad] === null
          ? '1969-12-31'
          : objetoAnterior?.[propiedad]; // this is for prevent wrong comparation
      const valorNuevo = objetoNuevo?.[propiedad];
      if (typeof valorAnterior === 'object' && typeof valorNuevo === 'object') {
        if (
          rutaActual === 'declarant.emails' ||
          rutaActual === 'driver.emails'
        ) {
          const sameEmails = this.compareArrays(valorAnterior, valorNuevo);

          if (sameEmails !== false) {
            propiedadesActualizadas[rutaActual] = {
              valorAnterior: sameEmails['valorAnterior'],
              valorNuevo: sameEmails['valorNuevo'],
            };
          }
        } else if (rutaActual === 'signages') {
          const sameSignages = this.compareArrays(
            valorAnterior?.map(({ name }) => name),
            valorNuevo?.map(({ name }) => name),
          );

          if (sameSignages !== false) {
            propiedadesActualizadas['signages.name'] = {
              valorAnterior: sameSignages['valorAnterior'],
              valorNuevo: sameSignages['valorNuevo'],
            };
          }
        } else if (
          rutaActual === 'thirdPartyInvolved.thirdPartyInvolvedInformation'
        ) {
          const sameThirds = this.compareThirdParties(
            valorAnterior,
            valorNuevo,
          );

          if (sameThirds !== false) {
            // CONSOLIDED_THIRD_PARTY
            propiedadesActualizadas[
              'thirdPartyInvolved.thirdPartyInvolvedInformation'
            ] = {
              valorAnterior: sameThirds['valorAnterior'],
              valorNuevo: sameThirds['valorNuevo'],
            };
          }
        } else {
          const subPropiedadesActualizadas = this.compareObjects(
            valorAnterior,
            valorNuevo,
            rutaActual,
          );
          Object.assign(propiedadesActualizadas, subPropiedadesActualizadas);
        }
      } else if (valorAnterior !== valorNuevo) {
        propiedadesActualizadas[rutaActual] = {
          valorAnterior: valorAnterior,
          valorNuevo: valorNuevo,
        };
      }
    }

    return this.deleteKeys(propiedadesActualizadas);
  };

  private compareArrays = (previousEmails, currentEmails) => {
    // return false when both values are same
    if (previousEmails?.length === 0 && currentEmails?.length === 0) {
      return false;
    } else if (previousEmails?.length === currentEmails?.length) {
      let exist = true;
      previousEmails?.forEach((email) => {
        exist = exist && currentEmails?.includes(email);
      });

      if (exist) {
        return false;
      } else {
        const result = {
          valorAnterior: previousEmails.join(', '),
          valorNuevo: currentEmails.join(', '),
        };

        return result;
      }
    } else {
      const valorNuevo = currentEmails?.length
        ? currentEmails.join(', ')
        : 'vacío';
      const valorAnterior = previousEmails?.length
        ? previousEmails.join(', ')
        : 'vacío';

      const result = {
        valorAnterior,
        valorNuevo,
      };

      return result;
    }
  };

  private compareThirdParties = (previousThirdParties, currentThirdParties) => {
    // return false when both values are same
    if (
      previousThirdParties?.length === 0 &&
      currentThirdParties?.length === 0
    ) {
      return false;
    } else if (previousThirdParties?.length === currentThirdParties?.length) {
      const toSameLength = previousThirdParties?.length;
      const result = this.compareAndGenereText(
        previousThirdParties,
        currentThirdParties,
        toSameLength,
      );

      if (result?.updatedItems?.length) {
        return {
          valorAnterior: result.generatedText,
          valorNuevo: true,
        };
      } else {
        return false;
      }
    } else if (currentThirdParties?.length > previousThirdParties?.length) {
      const toSameLength = previousThirdParties?.length;
      // compare same arrays
      let consolidedAndGeneratedText = '';
      const { generatedText, updatedItems } = this.compareAndGenereText(
        previousThirdParties,
        currentThirdParties,
        toSameLength,
      );
      consolidedAndGeneratedText += generatedText;

      const aditionalTexts = [];
      for (
        let index = toSameLength;
        index < currentThirdParties.length;
        index++
      ) {
        const currentThirdParty = currentThirdParties[index];

        const newThirdPartyText = this.newThirdParty(currentThirdParty);

        aditionalTexts.push(
          `<b>Agregó nuevo item </b><br/>${newThirdPartyText}`,
        );
      }
      consolidedAndGeneratedText += aditionalTexts.join('<br/>');

      return {
        valorAnterior: consolidedAndGeneratedText,
        valorNuevo: true,
      };
    }
    return false;
  };

  private newThirdParty = (thirdParty) => {
    const flatThirdParty = flattenObject(thirdParty);
    const texts = [];
    for (const key in flatThirdParty) {
      if (flatThirdParty.hasOwnProperty(key)) {
        const value = flatThirdParty[key];
        const title = claveMetadata()[key]?.title;
        if (title !== undefined) {
          texts.push(
            `<b>"${title}"</b><br/> con valor '${formatedBoolean(value)}'`,
          );
        }
      }
    }
    return texts.length ? texts.join('<br/>') : '';
  };

  private compareAndGenereText = (
    previousThirdParties,
    currentThirdParties,
    nIteration,
  ) => {
    const updatedItems = [];
    for (let index = 0; index < nIteration; index++) {
      const previousThirdParty = previousThirdParties[index];
      const currentThirdParty = currentThirdParties[index];

      const compared = this.compareObjects(
        previousThirdParty,
        currentThirdParty,
      );

      const cleanedObject = this.deleteKeys(compared);

      if (!isObjectEmpty(cleanedObject)) {
        updatedItems.push(cleanedObject);
      }
    }
    let generatedText = '';

    for (const item of updatedItems) {
      const genered = this.generateTextWithUpdates(item);
      generatedText += `${genered}`;
    }

    const newText = generatedText.replace(
      /<b>"DAÑOS A TERCEROS": <\/b><br\/>/g,
      '',
    );
    return {
      updatedItems,
      generatedText: newText,
    };
  };

  private compareDateTimes = (diferencias: object) => {
    const fechasConvertidas = [
      'claimDate',
      'claimTime',
      'driver.licenseValidityStartDate',
      'driver.licenseValidityEndDate',
      'policeReport.declarationDate',
      'policeReport.reportDate',
      'policeReport.judicialCourt.citationDate',
      'serviceOrder.workshopEntryDate',
      'serviceOrder.workshopDepartureDate',
      'totalLossAnalysis.lossDeclaredDate',
      'totalLossAnalysis.dateKeysReceived',
      'totalLossAnalysis.foundVehicleDate',
      'generalManagement.rescuedVehicleDate',
    ];

    for (const key of fechasConvertidas) {
      if (diferencias.hasOwnProperty(key)) {
        const diferencia = diferencias[key];
        if (diferencia) {
          if ('claimTime' === key) {
            diferencia.valorAnterior = transformToTimeString(
              diferencia.valorAnterior,
            );
            diferencia.valorNuevo = transformToTimeString(
              diferencia.valorNuevo,
            );
          } else {
            if (diferencia.valorAnterior != null) {
              const anteriorValue = DateTime.fromFormat(
                diferencia.valorAnterior,
                'yyyy-MM-dd',
              ).toFormat('dd/MM/yyyy');
              diferencia.valorAnterior = anteriorValue;
            }

            if (diferencia.valorNuevo != null) {
              const newValue = DateTime.fromFormat(
                convertirAFechaCorta(diferencia.valorNuevo),
                'yyyy-MM-dd',
              )
                .plus({ days: 1 })
                .toFormat('dd/MM/yyyy');

              diferencia.valorNuevo = newValue;
            }
          }

          if (
            diferencia.valorAnterior === '31/12/1969' ||
            diferencia.valorAnterior === '01/01/1970'
          ) {
            diferencia.valorAnterior = null;
          }
          if (
            diferencia.valorNuevo === '31/12/1969' ||
            diferencia.valorNuevo === '01/01/1970'
          ) {
            diferencia.valorNuevo = null;
          }

          if (diferencia.valorAnterior === diferencia.valorNuevo) {
            delete diferencias[key];
          }
        }
      }
    }

    return diferencias;
  };

  private deleteKeys = (objeto) => {
    const keysToDelete = [
      '^id$',
      '^thirdPartyInvolvedId$',
      '^thirdPartyInvolved.id$',
      '^thirdPartyPersonOrPropertyInformationId$',
      '^thirdPartyPersonOrPropertyInformation.id$',
      '^thirdPartyVehicleInformationId$',
      '^thirdPartyVehicleInformation.id$',
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.id/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.thirdPartyInvolvedId/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.thirdPartyPersonOrPropertyInformationId/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.thirdPartyPersonOrPropertyInformation\.id/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.thirdPartyVehicleInformationId/,
      /thirdPartyInvolved\.thirdPartyInvolvedInformation\.\d+\.thirdPartyVehicleInformation.id/,
      // unused keys - start
      '^claimCause.id$',
      '^claimCause.claimType.code$',
      '^claimCause.claimType.id$',
      '^driver.licenseType.id$',
      '^driver.licenseClass.id$',
      '^driver.licenseType.id$',
      '^vehicle.id$',
      '^signages.id$',
      '^policeReport.judicialCourt.id$',
      '^address.commune.id$',
      '^address.commune.region.id$',
      '^claimStatus.id$',
      '^documents.id$',
      '^documents.documentType.id$',
      // unused keys - end
    ];

    const newObject = { ...objeto };

    keysToDelete.forEach((key) => {
      for (const objKey in newObject) {
        const regex = new RegExp(key);
        const regexResult = regex.exec(objKey);
        if (regexResult) {
          delete newObject[objKey];
        }
      }
    });

    return newObject;
  };

  async updateLastDocumentDate(claimId: string) {
    try {
      await this.claimRepository.update(claimId, {
        lastDocumentDate: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.customError(
        `${this.getNamespace()}.updateLastDocumentDate ERROR`,
        { error },
      );
      if (error instanceof HttpException) throw error;
      handleDBExceptions(error);
    }
  }

  async unlinkOS(claimId: string, userId: string) {
    try {

      if (!userId) {
        throw new BadRequestException('userId is required');
      }

      const { serviceOrder } = await this.claimFindService.findOneWithAllProps(claimId,);
      const foundUser = await this.userService.findOneOnAMService(userId);

      if (!serviceOrder) {
        throw new UnprocessableEntityException(
          'The claim does not have OS assigned',
        );
      }

      await this.claimRepository.update(
        { id: claimId },
        { serviceOrder: null },
      );

      await this.claimBlogService.systemSaveGeneral({
        claimId,
        userId,
        observation: `<p>El usuario <strong>${foundUser.fullname}</strong> desvinculó la orden <strong>${serviceOrder.osId}</strong></p>`,
      });

      return { message: 'Service order unlinked successfully' };
      
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Error unlinking service order: ${error.message}`,
      );
    }
  }
}
