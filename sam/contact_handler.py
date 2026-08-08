import json
import os
import time
import uuid

import boto3

TABLE_NAME = os.environ.get('VISITOR_TABLE')

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(TABLE_NAME)


def response(body, status_code=200):
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        },
        'body': json.dumps(body),
    }


def increment_visitor_count():
    result = table.update_item(
        Key={'pk': 'VISITOR'},
        UpdateExpression='SET visits = if_not_exists(visits, :zero) + :inc',
        ExpressionAttributeValues={
            ':inc': 1,
            ':zero': 0,
        },
        ReturnValues='UPDATED_NEW',
    )
    return int(result['Attributes'].get('visits', 0))


def save_contact_message(body):
    item = {
        'pk': f'CONTACT#{str(uuid.uuid4())}',
        'name': body.get('name', ''),
        'email': body.get('email', ''),
        'message': body.get('message', ''),
        'createdAt': int(time.time()),
    }
    table.put_item(Item=item)
    return item


def lambda_handler(event, context):
    method = event.get('httpMethod', 'GET')

    if method == 'OPTIONS':
        return response({'message': 'CORS preflight'})

    if method == 'GET':
        count = increment_visitor_count()
        return response({'count': count})

    if method == 'POST':
        try:
            body = json.loads(event.get('body') or '{}')
        except json.JSONDecodeError:
            return response({'error': 'Invalid JSON payload'}, 400)

        if not body.get('name') or not body.get('email') or not body.get('message'):
            return response({'error': 'name, email, and message are required'}, 400)

        item = save_contact_message(body)
        return response({'message': 'Contact message received', 'id': item['pk']})

    return response({'error': 'Method not allowed'}, 405)
