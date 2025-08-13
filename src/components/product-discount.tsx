import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Button, FormControl, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from "@mui/material";

  interface RowData {
    slNo: number;
    item: string;
    quantity: number;
    rate: number;
    discount: number;
    finalAmount: number;
  }

  interface Discount {
    type: string;
    [key: string]: any;
  }

  interface Stock {
    quantity: number;
    [key: string]: any;
  }

  interface Product {
    productId: string;
    productName: string;
    price: number;
    discount: Discount[];
    stock: Stock;
    [key: string]: any;
  }
const ProductDiscount = () => {
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  
  const [selectedProductDiscount, setSelectedProductDiscount] = useState<Discount[]>([]);
  
  const [selectedProductStock, setSelectedProductStock] = useState<Stock>({ quantity: 0 });
  
  const [products, setProducts] = useState<Product[]>([]);

  const [rows, setRows] = useState<RowData[]>([]); 

  useEffect(() => {
    if (products.length === 0) {
      axios.get<any>('https://localhost:7017/api/Product/getProducts')
      .then(response => setProducts(response.data))
      .catch(error => console.error(error));
    }
    
  }, [products]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const handleChange = (event: any) => {
    setQuantity(0)
    setSelectedProduct(event.target.value)

    products.find((product: any) => {
      if (product.productId === event.target.value) {
        setSelectedProductDiscount(product.discount);
        setSelectedProductStock(product.stock);
      }
    });
  };

const bindProducts = () => {
    return products.map((product: any) => (
      <MenuItem disabled ={product.stock && product.stock.quantity === 0} key={product.productId} value={product.productId}>
     {product.productName}
      </MenuItem>
    ));
  }
  const [quantity, setQuantity] = useState<number>(0);

  function handleQuantityChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void {
    const value = Number(event.target.value);
    if (value > selectedProductStock.quantity) {
      alert("Quantity cannot be greater than available stock");
      return;
    }
    setQuantity(value);
  }

  function handleAdd(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
    if (!selectedProduct) return;

    const product = products.find((p: any) => p.productId === selectedProduct);
    if (!product) return;

    if (product.price <= 0) {
      alert("There is no price for this product");
      return;
    }

    const rate = product.price || 0;
    let discount = 0;

    if (selectedProductDiscount && selectedProductDiscount.length > 0) {
      const disc = selectedProductDiscount[0];
      if (disc.type.toLocaleLowerCase() === "percentage" && disc.discountAmount) {
        discount = (rate * quantity * disc.discountAmount) / 100;
      } else if (disc.type.toLocaleLowerCase() === "flat" && disc.discountAmount) {
        discount = disc.discountAmount * quantity;
      }
      else if (disc.type.toLocaleLowerCase() === "by one get one" && quantity > 1) {
        const freeItems = Math.floor(quantity / 2);
        discount = freeItems * rate;
      }
      else if (disc.type.toLocaleLowerCase() === "buy two get one" && quantity > 2) {
        const freeItems = Math.floor(quantity / 3);
        discount = freeItems * rate;
      }
      else if (disc.type.toLocaleLowerCase() === "buy three get three" && quantity >= 6) {
        const freeItems = Math.floor(quantity / 6) * 3;
        discount = freeItems * rate;
      }
    }

    const finalAmount = rate * quantity - discount;

    setRows(prevRows => [
      ...prevRows,
      {
        slNo: prevRows.length + 1,
        item: product.productName,
        quantity,
        rate,
        discount,
        finalAmount,
      }
    ]);

    setQuantity(0);
  }

  return ( 
    <>
      <div className="product-discount-header">
        <h1>Product Discount</h1>
        <p>Check out our latest discounts on products!</p>
        <div>
         {selectedProduct && selectedProductDiscount && selectedProductDiscount.length > 0 && <p>Discount for selected product : {selectedProductDiscount.map(m=> {return m.type})}</p>}
          <FormControl sx={{ m: 1, minWidth: 120 }}>
            <InputLabel id="demo-controlled-open-select-label">Products</InputLabel>
            <Select
              labelId="demo-controlled-open-select-label"
              id="demo-controlled-open-select"
              open={open}
              onClose={handleClose}
              onOpen={handleOpen}
              value={selectedProduct}
              label="Products"
              onChange={handleChange}
            >
              {bindProducts() }
            </Select>
          </FormControl>
         <Box
      component="form"
      sx={{ '& .MuiTextField-root': { m: 1, width: '15ch' } }}
      noValidate
      >
        <TextField label="Quantity" id="outlined-size-normal" value={quantity} onChange={handleQuantityChange}  />
    </Box>
          <Button disabled={selectedProduct && quantity > selectedProductStock.quantity || quantity === 0} variant="contained" onClick={handleAdd}>ADD</Button>
        </div>
      </div>

      <div className="product-discount-footer">
        <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell>Sl No.</TableCell>
            <TableCell align="right">Item</TableCell>
            <TableCell align="right">Quantity</TableCell>
            <TableCell align="right">Rate</TableCell>
            <TableCell align="right">Discount</TableCell>
            <TableCell align="right">Final Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.slNo}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {row.slNo}
              </TableCell>
              <TableCell align="right">{row.item}</TableCell>
              <TableCell align="right">{row.quantity}</TableCell>
              <TableCell align="right">{row.rate}</TableCell>
              <TableCell align="right">{row.discount}</TableCell>
              <TableCell align="right">{row.finalAmount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    <TextField label="TotalAmount" id="outlined-size-normal" value={rows.reduce((partialSum, a) => partialSum + a.finalAmount, 0)}   />
      </div>
    </>

    
  );
}

export default ProductDiscount;