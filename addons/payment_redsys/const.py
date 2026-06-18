# Part of Odoo. See LICENSE file for full copyright and licensing details.

# The codes of the payment methods to activate when Redsys is activated.
DEFAULT_PAYMENT_METHOD_CODES = {
    # Primary payment methods
    'card',
    'bizum',
    # Brand payment methods
    'visa',
    'mastercard',
    'amex',
    'diners',
    'jcb',
}

# Mapping of payment method codes to Redsys codes.
PAYMENT_METHODS_MAPPING = {
    'bizum': 'z',
    'card': 'C',
    'visa': '1',
    'mastercard': '2',
    'amex': '8',
    'diners': '6',
    'jcb': '9',
}

# Mapping of transaction states to Redsys payment statuses.
# See https://pagosonline.redsys.es/desarrolladores-inicio/integrate-con-nosotros/parametros-de-entrada-y-salida/.
PAYMENT_STATUS_MAPPING = {
    'done': tuple(f'{i:04}' for i in range(100)) + ('400', '900'),  # From 0000 to 0099, 400 and 900
    'cancel': (
        '9915',
    ),
    'error': (
        '101',
        '102',
        '106',
        '125',
        '129',
        '172',
        '173',
        '174',
        '180',
        '184',
        '190',
        '191',
        '195',
        '202',
        '904',
        '909',
        '913',
        '944',
        '950',
        '9912',
        '912',
        '9064',
        '9078',
        '9093',
        '9094',
        '9104',
        '9218',
        '9253',
        '9256',
        '9257',
        '9261',
        '9997',
        '9998',
        '9999',
    ),
}

# Mapping of Redsys response codes to human-readable error messages.
# Only covers canceled and error states; successful codes (0000-0099, 400, 900) are excluded.
# See https://pagosonline.redsys.es/desarrolladores-inicio/integrate-con-nosotros/parametros-de-entrada-y-salida/#tablepress-11_wrapper
ERROR_MESSAGES = {
    "Invalid card details.": [102, 115, 129, 191, 201, 9064, 9093, 9253],
    "Insufficient funds or limit exceeded.": [110, 116, 121, 162, 193, 9261],
    "Authentication failed.": [106, 112, 117, 123, 126, 184, 187, 195, 206, 9104, 9999],
    "Operation not allowed for this card or payment method.": [104, 114, 130, 204, 950, 9078, 9218, 9256, 9257],
    "Transaction declined by the bank.": [101, 107, 118, 125, 163, 171, 172, 173, 174, 180, 181, 182, 190, 202, 290, 9094],
    "Technical error. Please try again later.": [904, 909, 912, 913, 940, 941, 944, 945, 965, 9997, 9998],
}

CODE_TO_MESSAGE = {
    f'{code:04}': msg
    for msg, codes in ERROR_MESSAGES.items()
    for code in codes
}
