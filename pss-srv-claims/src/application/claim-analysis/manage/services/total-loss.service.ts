import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TotalLossAnalysis } from 'src/domain/claim-analysis/entities/totalLossAnalysis.entity';
import { BaseService } from 'src/infraestructure/common/base.service';
import { Repository } from 'typeorm';
import { CoverageEnum } from '../enums/coverage.enum';
import { GpsStatusEnum } from '../enums/gps-status.enum';
import { TotalLossDescriptionEnum } from '../enums/totalLossDescription.enum';
import { TotalLossLocationEnum } from '../enums/totalLossLocation.enum';
import { TotalLossType } from '../enums/totalLossType.enum';

@Injectable()
export class TotalLossService extends BaseService<TotalLossAnalysis> {
  constructor(
    @InjectRepository(TotalLossAnalysis)
    private readonly totalLossAnalysisRepository: Repository<TotalLossAnalysis>,
  ) {
    super(totalLossAnalysisRepository);
  }
  getTypes() {
    const enumValues: string[] = Object.values(TotalLossType);
    return enumValues;
  }

  getDescriptions(totalLossType?: string) {
    const enumValues: string[] = Object.values(TotalLossDescriptionEnum);

    if (totalLossType === TotalLossType.MISAPPROPRIATION) {
      return enumValues.filter((desc) => desc === TotalLossDescriptionEnum.API);
    }

    if (totalLossType === TotalLossType.TOTAL_LOSS) {
      return enumValues.filter(
        (desc) =>
          desc === TotalLossDescriptionEnum.THEFT ||
          desc === TotalLossDescriptionEnum.RECOVERED_THEFT ||
          desc === TotalLossDescriptionEnum.DAMAGE ||
          desc === TotalLossDescriptionEnum.BURNED ||
          desc === TotalLossDescriptionEnum.OVERTURNED
      );
    }

    if (totalLossType === TotalLossType.POSSIBLE_TOTAL_LOSS) {
      return enumValues.filter(
        (desc) =>
          desc === TotalLossDescriptionEnum.THEFT ||
          desc === TotalLossDescriptionEnum.RECOVERED_THEFT ||
          desc === TotalLossDescriptionEnum.DAMAGE ||
          desc === TotalLossDescriptionEnum.BURNED ||
          desc === TotalLossDescriptionEnum.OVERTURNED
      );
    }

    if (!totalLossType) return enumValues;
  }

  getCoverage(description: string) {
    const enumValues: string[] = Object.values(CoverageEnum);
    const descriptionList = this.getDescriptions();

    if (!descriptionList.includes(description))
      throw new NotFoundException('The description doesnt exists');

    if (description === TotalLossDescriptionEnum.THEFT) {
      return enumValues.filter(
        (cov) =>
          cov === CoverageEnum.SEC_CIA ||
          cov === CoverageEnum.SEC_CUSTOMER ||
          cov === CoverageEnum.PT_REJECTED ||
          cov === CoverageEnum.PT_PROVIDER ||
          cov === CoverageEnum.PT_RAR ||
          cov === CoverageEnum.PT_DEDUCTIBLE ||
          cov === CoverageEnum.PT_OPERATIONS,
      );
    }

    if (
      description === TotalLossDescriptionEnum.RECOVERED_THEFT ||
      description === TotalLossDescriptionEnum.DAMAGE ||
      description === TotalLossDescriptionEnum.BURNED ||
      description === TotalLossDescriptionEnum.OVERTURNED
    ) {
      return enumValues.filter(
        (cov) =>
          cov === CoverageEnum.SEC_CIA ||
          cov === CoverageEnum.SEC_CUSTOMER ||
          cov === CoverageEnum.PT_INNER ||
          cov === CoverageEnum.PT_REJECTED ||
          cov === CoverageEnum.PT_PROVIDER ||
          cov === CoverageEnum.PT_RAR ||
          cov === CoverageEnum.PT_DEDUCTIBLE ||
          cov === CoverageEnum.PT_OPERATIONS,
      );
    }

    if (description === TotalLossDescriptionEnum.API) {
      return enumValues.filter(
        (cov) => cov === CoverageEnum.SEC_CIA || cov === CoverageEnum.PT_INNER ||
          cov === CoverageEnum.PT_DEDUCTIBLE ||
          cov === CoverageEnum.PT_OPERATIONS,
      );
    }

    if (description === TotalLossDescriptionEnum.PROVIDER) {
      return enumValues.filter((cov) => cov === CoverageEnum.PT_PROVIDER ||
        cov === CoverageEnum.PT_DEDUCTIBLE ||
        cov === CoverageEnum.PT_OPERATIONS,);
    }

    if (description === TotalLossDescriptionEnum.RAR) {
      return enumValues.filter((cov) => cov === CoverageEnum.PT_RAR ||
        cov === CoverageEnum.PT_DEDUCTIBLE ||
        cov === CoverageEnum.PT_OPERATIONS,);
    }

    return enumValues;
  }

  getLocations() {
    const enumValues: string[] = Object.values(TotalLossLocationEnum);
    return enumValues;
  }

  getGpsStatusses() {
    const enumValues: string[] = Object.values(GpsStatusEnum);
    return enumValues;
  }
}
