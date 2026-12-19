import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import CasinoIcon from '@mui/icons-material/Casino';
import Typography from '@mui/material/Typography';
import { formatAsPrice } from '~/utils/utils';
import AddProductToCart from '~/components/AddProductToCart/AddProductToCart';
import { useCatalogProducts } from '~/queries/products';

export default function Products() {
  const { data = [], isLoading } = useCatalogProducts();

  if (isLoading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Grid container spacing={4}>
      {/* eslint-disable-next-line @typescript-eslint/no-unused-vars */}
      {data.map(({ count, ...product }) => (
        <Grid item key={product.id} xs={12} sm={6} md={4}>
          <Card
            sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
          >
            {product.image ? (
              <CardMedia
                sx={{
                  pt: '75%',
                  bgcolor: 'grey.100',
                  backgroundSize: 'contain',
                }}
                image={product.image}
                title={product.title}
              />
            ) : (
              <Box
                sx={{
                  pt: '75%',
                  position: 'relative',
                  bgcolor: 'grey.100',
                  color: 'grey.400',
                }}
              >
                <CasinoIcon
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    m: 'auto',
                    fontSize: 72,
                  }}
                />
              </Box>
            )}
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography gutterBottom variant="h5" component="h2">
                {product.title}
              </Typography>
              <Typography>{formatAsPrice(product.price)}</Typography>
              <Typography variant="body2" color="text.secondary">
                {count === 0 ? 'Out of stock' : `In stock: ${count}`}
              </Typography>
            </CardContent>
            <CardActions>
              <AddProductToCart product={product} />
            </CardActions>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
