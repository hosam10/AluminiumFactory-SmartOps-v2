export interface CalculatedMeasurements {
  measurement_id: string;
  order_id: string;
  order_name: string;
  product_name: string;
  length: number;
  width: number;
  [key: string]: string | number;
}

export type ProductType = 
  | '7000_without_box'
  | '7000_with_box'
  | '1700_with_box'
  | '1700_without_box'
  | 'keb'
  | 'hlon_tser'
  | '2000_door'
  | 'tres_hzza'
  | '7300_28'
  | '7300_18';

export function calculateMeasurements(
  productType: ProductType,
  length: number,
  width: number,
  measurementId: string,
  orderId: string,
  orderName: string,
  productName: string
): CalculatedMeasurements {
  const base: CalculatedMeasurements = {
    measurement_id: measurementId,
    order_id: orderId,
    order_name: orderName,
    product_name: productName,
    length,
    width,
  };

  switch (productType) {
    case '7000_without_box':
      return {
        ...base,
        tresLength: length - 200,
        tresWidth: width - 100,
        mzoza: length,
        tsdSholev: length - 77,
        up_down_Border: width - 26,
        up_down_knf: (width - 30) / 2,
        rshtLength: length - 75,
        rshtWidth: width / 2,
        glasLength: length - 170,
        glasWidth: (width - 147) / 2,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
      };

    case '7000_with_box':
      return {
        ...base,
        tresLength: length - 200,
        tresWidth: width - 100,
        mzoza: length,
        tsdSholev: length - 77,
        up_down_Border: width - 26,
        up_down_knf: (width - 30) / 2,
        rshtLength: length - 75,
        rshtWidth: width / 2,
        glasLength: length - 170,
        glasWidth: (width - 147) / 2,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
      };

    case '1700_with_box':
      return {
        ...base,
        boxWidth: width,
        mzoza: length - 283,
        tsdSholev: (length - 68) - 283,
        up_down_Border: width - 27,
        up_down_knf: (width - 35) / 2,
        rshtLength: (length - 66) - 283,
        rshtWidth: (width - 20) / 2,
        glasLength: (length - 138) - 283,
        glasWidth: (width - 110) / 2,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
        youem: length - 200,
        zvet: width,
      };

    case '1700_without_box':
      return {
        ...base,
        mzoza: length,
        tsdSholev: length - 68,
        up_down_Border: width - 27,
        up_down_knf: (width - 35) / 2,
        rshtLength: length - 66,
        rshtWidth: (width - 20) / 2,
        glasLength: length - 138,
        glasWidth: (width - 110) / 2,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
      };

    case 'keb':
      return {
        ...base,
        mshkofwidth: width,
        mshkoflength: length,
        widthknf: width - 40,
        lengthknf: width - 38,
        rshtLength: length - 57,
        rshtWidth: width - 61,
        glasLength: 0,
        glasWidth: 0,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
      };

    case 'hlon_tser':
      return {
        ...base,
        mshkofwidth: width,
        mshkoflength: length,
        widthknf: width - 38,
        lengthknf: width - 38,
        rshtLength: length - 57,
        rshtWidth: width - 61,
        glasLength: length - 111,
        glasWidth: width - 111,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
      };

    case '2000_door':
      return {
        ...base,
        mshkofwidth: width,
        mshkoflength: length,
        widthknf: width - 130,
        lengthknf: length - 75,
        hlbshotwidth: width + 70,
        hlbshotlength: length + 35,
      };

    case 'tres_hzza':
      return {
        ...base,
        mselot: width,
        mzoza: length - 8,
        widthknf: width + 15,
        lengthknf: width - 25,
      };

    case '7300_28':
      return {
        ...base,
        msela_up_down: width - 27,
        knf_up_down: (width / 2) + 5,
        knf_tsd: length - 48,
        sholev: length - 48,
        glasLength: length - 48 - 94,
        glasWidth: ((width / 2) + 5) - 94,
        knfrsht_up_down: (width / 2) + 5,
        knfrsht_tsd: length - 48,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
        shtl: length - 63.5,
      };

    case '7300_18':
      return {
        ...base,
        msela_up_down: width - 27,
        knf_up_down: (width / 2) + 5,
        knf_tsd: length - 38,
        sholev: length - 48,
        glasLength: length - 48 - 94,
        glasWidth: ((width / 2) + 5) - 94,
        knfrsht_up_down: (width / 2) + 5,
        knfrsht_tsd: length - 48,
        hlbshotwidth: width + 50,
        hlbshotlength: length + 50,
        shtl: length - 63.5,
      };

    default:
      return base;
  }
}

export function getProductTypeFromName(productName: string, productNum: string): ProductType | null {
  const name = productName.toLowerCase();
  const num = productNum.toLowerCase();

  // Check for 7000 series
  if (name.includes('7000') || num.includes('7000')) {
    if (name.includes('box') || name.includes('with box')) {
      return '7000_with_box';
    }
    return '7000_without_box';
  }

  // Check for 1700 series
  if (name.includes('1700') || num.includes('1700')) {
    if (name.includes('box') || name.includes('with box')) {
      return '1700_with_box';
    }
    return '1700_without_box';
  }

  // Check for 7300 series
  if (name.includes('7300') || num.includes('7300')) {
    if (name.includes('28') || num.includes('28')) {
      return '7300_28';
    }
    if (name.includes('18') || num.includes('18')) {
      return '7300_18';
    }
  }

  // Check for other types
  if (name.includes('keb') || num.includes('keb')) {
    return 'keb';
  }

  if (name.includes('hlon') || name.includes('tser') || num.includes('hlon') || num.includes('tser')) {
    return 'hlon_tser';
  }

  if (name.includes('2000') || name.includes('door') || num.includes('2000')) {
    return '2000_door';
  }

  if (name.includes('tres') || name.includes('hzza') || num.includes('tres') || num.includes('hzza')) {
    return 'tres_hzza';
  }

  return null;
}

export function formatCalculationLabel(key: string): string {
  const labels: Record<string, string> = {
    tresLength: 'Tres Length',
    tresWidth: 'Tres Width',
    mzoza: 'Mzoza',
    tsdSholev: 'TSD Sholev',
    up_down_Border: 'Up/Down Border',
    up_down_knf: 'Up/Down KNF',
    rshtLength: 'RSHT Length',
    rshtWidth: 'RSHT Width',
    glasLength: 'Glas Length',
    glasWidth: 'Glas Width',
    hlbshotwidth: 'Hlbshot Width',
    hlbshotlength: 'Hlbshot Length',
    boxWidth: 'Box Width',
    youem: 'Youem',
    zvet: 'Zvet',
    mshkofwidth: 'Mshkof Width',
    mshkoflength: 'Mshkof Length',
    widthknf: 'Width KNF',
    lengthknf: 'Length KNF',
    mselot: 'Mselot',
    msela_up_down: 'Msela Up/Down',
    knf_up_down: 'KNF Up/Down',
    knf_tsd: 'KNF TSD',
    sholev: 'Sholev',
    knfrsht_up_down: 'KNF RSHT Up/Down',
    knfrsht_tsd: 'KNF RSHT TSD',
    shtl: 'SHTL',
  };

  return labels[key] || key;
}

