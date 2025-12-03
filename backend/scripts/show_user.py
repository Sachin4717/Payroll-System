import redis, json

r = redis.Redis(host='localhost', port=6379, decode_responses=True)
key = 'user:hire-me@anshumat.org'
val = r.get(key)
print('Redis key:', key)
print('Value:')
print(val)
