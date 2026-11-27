identification division.
program-id. order-calc.
data division.
working-storage section.
01 raw-id pic x(20).
01 raw-qty pic x(20).
01 product-id binary-long.
01 qty binary-long.
01 i binary-long.
01 price-value pic 9(6).
01 stock-value pic 9(4).
01 subtotal-value pic 9(8).
01 total-value pic 9(9) value 0.
01 seen-table.
   02 seen-qty binary-long occurs 6 times.
01 prices.
   02 filler pic 9(6) value 000499.
   02 filler pic 9(6) value 000899.
   02 filler pic 9(6) value 001299.
   02 filler pic 9(6) value 000699.
   02 filler pic 9(6) value 000349.
   02 filler pic 9(6) value 001099.
01 price-table redefines prices.
   02 product-price pic 9(6) occurs 6 times.
01 stocks.
   02 filler pic 9(4) value 0020.
   02 filler pic 9(4) value 0012.
   02 filler pic 9(4) value 0008.
   02 filler pic 9(4) value 0015.
   02 filler pic 9(4) value 0025.
   02 filler pic 9(4) value 0010.
01 stock-table redefines stocks.
   02 product-stock pic 9(4) occurs 6 times.
procedure division.
    initialize seen-table
    accept raw-id from argument-value
    if raw-id = 'catalog'
        perform varying i from 1 by 1 until i > 6
            display 'PRODUCT ' i ' ' product-price(i) ' ' product-stock(i)
        end-perform
        stop run
    end-if
    perform until raw-id = 'END'
        accept raw-qty from argument-value
        if function trim(raw-id) is not numeric or
           function trim(raw-qty) is not numeric
            display 'ERROR Invalid product or quantity'
            move 1 to return-code
            stop run
        end-if
        if function numval(raw-id) < 1 or > 6 or
           function numval(raw-qty) < 1 or > 9999
            display 'ERROR Invalid product or quantity'
            move 1 to return-code
            stop run
        end-if
        compute product-id = function numval(raw-id)
        compute qty = function numval(raw-qty)
        add qty to seen-qty(product-id)
        if seen-qty(product-id) > product-stock(product-id)
            display 'ERROR Quantity exceeds available stock'
            move 1 to return-code
            stop run
        end-if
        accept raw-id from argument-value
        if raw-id = spaces
            display 'ERROR Missing order terminator'
            move 1 to return-code
            stop run
        end-if
    end-perform
    perform varying i from 1 by 1 until i > 6
        if seen-qty(i) > 0
            compute subtotal-value = seen-qty(i) * product-price(i)
            add subtotal-value to total-value
            display 'ITEM ' i ' ' seen-qty(i) ' ' product-price(i) ' ' subtotal-value
        end-if
    end-perform
    if total-value = 0
        display 'ERROR Empty order'
        move 1 to return-code
        stop run
    end-if
    display 'TOTAL ' total-value
    stop run.
