import os
import json
import boto3

sm_arn = os.environ.get("SECRET_DB_ARN")
param_name = os.environ.get("CONFIG_ENDPOINT_PARAM")

sm = boto3.client("secretsmanager")
ssm = boto3.client("ssm")

def main(event, context):
    # No imprimir valores en logs
    meta = {"secret_arn": bool(sm_arn), "param_name": param_name}
    # Demo: resolver solo metadatos/longitud
    sec = sm.get_secret_value(SecretId=sm_arn) if sm_arn else {}
    prm = ssm.get_parameter(Name=param_name, WithDecryption=True) if param_name else {}
    resp = {
        "ok": True,
        "secret_version_id": sec.get("VersionId"),
        "param_version": prm.get("Parameter", {}).get("Version"),
        "meta": meta
    }
    return {"statusCode": 200, "body": json.dumps(resp)}
