import { ProvinciasAttributes} from "../models/provincias";
import { CantonesAttributes, getCantonesModel } from "../models/cantones";
import { DistritosAttributes, getDistritosModel } from "../models/distritos";
import { getProvinciasModel } from "../models/provincias";
import { Client } from "@googlemaps/google-maps-services-js";
import { PlaceType2, Language } from '@googlemaps/google-maps-services-js';


export const getProvincias = async (): Promise<ProvinciasAttributes[]> => {
    
    const model = await getProvinciasModel();
    const result = await model.findAll();
    return result;
}

export const getCantonesByProvinciaId = async (id_provincia: string): Promise<CantonesAttributes[]> => {
    
    const model = await getCantonesModel();
    const result = await model.findAll({
        where: {
            id_provincia: id_provincia
        }
    });
    return result;
}

export const getDistritosByCantonId = async (id_canton: string): Promise<DistritosAttributes[]> => {
    const model = await getDistritosModel();
    const result = await model.findAll({
        where: {
            id_canton: id_canton
        }
    });
    return result;
}

export const getCantonById = async (id_canton: string): Promise<CantonesAttributes | null> => {
    const model = await getCantonesModel();
    const result = await model.findOne({
        where: {
            id_canton: id_canton
        }});
    return result ? result.get({ plain: true }) : null;
}

export const getDistritoById = async (id_distrito: string): Promise<DistritosAttributes | null> => {
    const model = await getDistritosModel();
    const result = await model.findOne({
        where: {
            id_distrito: id_distrito
        }});
    return result ? result.get({ plain: true }) : null;
}

export const getProvinciaById = async (id_provincia: string): Promise<ProvinciasAttributes | null> => {
    const model = await getProvinciasModel();
    const result = await model.findOne({
        where: {
            id_provincia: id_provincia
        }});
    return result ? result.get({ plain: true }) : null;
}

export async function findProvinciaByName(name: string): Promise<ProvinciasAttributes | null> {

    const model = await getProvinciasModel();
    const result = await model.findOne({
        where: {
            nombre_provincia: name
        }});
    return result ? result.get({ plain: true }) : null;
}

export async function findCantonByName(name: string, id_provincia: string): Promise<CantonesAttributes | null> {

    const model = await getCantonesModel();
    const result = await model.findOne({
        where: {
            nombre_canton: name,
            id_provincia: id_provincia
        }});
    return result ? result.get({ plain: true }) : null;
}

const googleMapsClient = new Client({});

export interface LocationFromCoords {
  provincia: { id: string; name: string } | null;
  canton:    { id: string; name: string } | null;
}

export const getLocationFromCoordinates = async (
  lat: number,
  lng: number
): Promise<LocationFromCoords> => {

    console.log('API KEY',process.env.GOOGLE_MAPS_API_KEY);
  const response = await googleMapsClient.reverseGeocode({
    params: {
      latlng: { lat, lng },
      language: Language.es,           // Returns Spanish names to match your CR data
      result_type: [PlaceType2.administrative_area_level_1, PlaceType2.administrative_area_level_2],
      key: process.env.GOOGLE_MAPS_API_KEY!,
    },
  });

  if (response.data.status !== 'OK' || !response.data.results.length) {
    return { provincia: null, canton: null };
  }

  let provinciaName: string | null = null;
  let cantonName:    string | null = null;

  for (const result of response.data.results) {
    for (const component of result.address_components) {
      if (component.types.includes(PlaceType2.administrative_area_level_1) && !provinciaName) {
        // Google returns "Provincia de San José" — strip the prefix
        provinciaName = component.long_name.replace(/^Provincia de\s*/i, '').trim();
      }
      if (component.types.includes(PlaceType2.administrative_area_level_2) && !cantonName) {
        cantonName = component.long_name.replace(/^Cantón de\s*/i, '').trim();
      }
    }
  }

  // Match against your DB (case-insensitive)
  const provincia = provinciaName ? await findProvinciaByName(provinciaName) : null;
  
  if(!provincia) {
    console.warn(`No matching provincia found in DB for Google Maps result: "${provinciaName}"`);
    throw new Error(`No matching provincia found in DB for Google Maps result: "${provinciaName}"`);    
  }

  const canton    = cantonName && provincia ? await findCantonByName(cantonName, provincia.id_provincia) : null;
  if(!canton) {
    console.warn(`No matching canton found in DB for Google Maps result: "${cantonName}"`);
    throw new Error(`No matching canton found in DB for Google Maps result: "${cantonName}"`);    
  }

  return { provincia:provincia ? { id: provincia.id_provincia, name: provincia.nombre_provincia } : null
                        , canton: canton ? { id: canton.id_canton, name: canton.nombre_canton } : null };
};