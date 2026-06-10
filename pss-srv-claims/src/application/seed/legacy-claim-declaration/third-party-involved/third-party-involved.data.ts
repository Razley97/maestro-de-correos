import { CreateThirdPartyInvolvedManagementDto } from 'src/application/legacy-claim-declaration/third-party-involved/dto/create.third-party-involved-management.dto';
import { DamageTypeEnum } from 'src/domain/legacy-claim-declaration/third-party-involved/enum/damage-type.enum';

export const thirdPartiesInvolvedData: CreateThirdPartyInvolvedManagementDto[] =
  [
    {
      propertyInvolved: false,
    },
    {
      propertyInvolved: true,
      peopleInjured: false,
      thirdPartyInformationAvailable: false,
    },
    {
      propertyInvolved: true,
      peopleInjured: false,
      thirdPartyInformationAvailable: true,
      thirdPartyInvolvedInformation: [
        {
          damageType: DamageTypeEnum.VEHICLE,
          thirdPartyVehicleInformation: {
            damageDescription:
              'The left rear bumper of the third-party vehicle was dented and scratched.',
            vehiclePlate: 'ABC123',
            identityNumber: '123456789',
            thirdPartyFullName: 'John Doe',
            phoneNumber: '+56 9 9999 9999',
            email: 'johndoe@email.com',
            hasInsurance: true,
            alcoholTestConducted: false,
          },
          thirdPartyPersonOrPropertyInformation: null,
        },
      ],
    },
    {
      propertyInvolved: true,
      peopleInjured: false,
      thirdPartyInformationAvailable: true,
      thirdPartyInvolvedInformation: [
        {
          damageType: DamageTypeEnum.PERSON_OR_PROPERTY,
          thirdPartyVehicleInformation: null,
          thirdPartyPersonOrPropertyInformation: {
            damageDescription: "The store's front window was broken.",
            damageDetail: 'The window was shattered into small pieces.',
            contactName: 'Jane Doe',
            phoneContact: '+56 9 9999 9990',
            additionalNotes:
              'The store owner was not present at the time of the incident.',
          },
        },
      ],
    },
  ];
