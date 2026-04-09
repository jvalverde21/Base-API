import express, { Request, Response } from 'express';
import { getCantonesByProvinciaId, getDistritosByCantonId, getProvincias, getCantonById,getDistritoById,getLocationFromCoordinates } from '../services/locations_Service';

const locationRoutes = express.Router();


locationRoutes.get('/locations/provincias/:id', async (req: Request, res: Response) => {

    res.status(200).json({ message: 'Get province by ID' });
});

locationRoutes.get('/locations/provincias', async (req: Request, res: Response) => {
    try{
        console.log('Received request for /locations/provincias');
        const language = req.headers['accept-language'] || 'en';
        if(req.i18n) req.i18n.changeLanguage(language);

        const provincias = await getProvincias();
        res.status(200).json(provincias);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving provinces', error });
    }
});

locationRoutes.get('/locations/provincias/:id/cantones', async (req: Request, res: Response) => {
    try{
        const language = req.headers['accept-language'] || 'en';
        if(req.i18n) req.i18n.changeLanguage(language);

        if(req.params.id === undefined || req.params.id === ""){
            res.status(400).json({ message: 'Invalid province ID' });
            return;
        }

        const id_provincia = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const cantones = await getCantonesByProvinciaId(id_provincia);
        res.status(200).json(cantones);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving cantones for province', error });
    }
});

locationRoutes.get('/locations/cantones/:id/distritos', async (req: Request, res: Response) => {
    try{
        const language = req.headers['accept-language'] || 'en';
        if(req.i18n) req.i18n.changeLanguage(language);

        if(req.params.id === undefined || req.params.id === ""){
            res.status(400).json({ message: 'Invalid canton ID' });
            return;
        }

        const id_canton = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const distritos = await getDistritosByCantonId(id_canton);
        res.status(200).json(distritos);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving distritos for canton', error });
    }
});

locationRoutes.get('/locations/cantones/:id', async (req: Request, res: Response) => {
    try{
        const language = req.headers['accept-language'] || 'en';
        if(req.i18n) req.i18n.changeLanguage(language);

        if(req.params.id === undefined || req.params.id === ""){
            res.status(400).json({ message: 'Invalid canton ID' });
            return;
        }

        const id_canton = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const canton = await getCantonById(id_canton);
        res.status(200).json(canton);
    }catch(error){
        res.status(500).json({ message: 'Error retrieving canton by ID', error });
    }
});

locationRoutes.get('/locations/distritos/:id', async (req: Request, res: Response) => {
    try{
        const language = req.headers['accept-language'] || 'en';
        if(req.i18n) req.i18n.changeLanguage(language);

        if(req.params.id === undefined || req.params.id === ""){
            res.status(400).json({ message: 'Invalid district ID' });
            return;
        }

        const id_distrito = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const distrito = await getDistritoById(id_distrito);
        res.status(200).json(distrito);
    }catch(error){
        res.status(500).json({ message: 'Error retrieving distrito by ID', error });
    }
});

locationRoutes.post('/locations/coords', async (req: Request, res: Response) => {
   
    console.log( 'Req',req.body);
   if (!req.body || typeof req.body.lat !== 'number' || typeof req.body.lng !== 'number') {
        res.status(400).json({ message: 'Invalid request body. Expected JSON with numeric lat and lng fields.' });
        return;
    }

    const { lat, lng } = req.body;
    let location;
    try {

        location = await getLocationFromCoordinates(lat, lng);
        //res.status(200).json(req.body);

    }catch(error){
        res.status(500).json({ message: 'Error retrieving location from coordinates', error });
        return;
    }
   
    return res.status(200).json({ message: 'Get location by coordinates', 
            body: location });
});

export default locationRoutes;